import { useCallback, useState } from 'react';
import type { CustomQuestion, ExhibitorUserRecord, UserState } from '../types';
import {
  createEmptyRecord,
  createEmptyUserState,
  hasRecordContent,
  loadUserState,
  saveUserState,
} from '../lib/storage';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useUserData() {
  const [initial] = useState(() => loadUserState());
  const [userState, setUserState] = useState<UserState>(initial.state);
  const [storageWarning, setStorageWarning] = useState<string | null>(initial.error);

  const commitState = useCallback((updater: (prev: UserState) => UserState) => {
    setUserState((prev) => {
      const next = updater(prev);
      const result = saveUserState(next);
      if (!result.ok) {
        setStorageWarning(result.error);
      } else {
        setStorageWarning(null);
      }
      return next;
    });
  }, []);

  const updateRecord = useCallback(
    (exhibitorId: string, updater: (prev: ExhibitorUserRecord) => ExhibitorUserRecord) => {
      const now = new Date().toISOString();
      commitState((prev) => {
        const current = prev.records[exhibitorId] ?? createEmptyRecord();
        const nextRecord = { ...updater(current), updatedAt: now };
        const nextRecords = { ...prev.records };

        if (hasRecordContent(nextRecord)) {
          nextRecords[exhibitorId] = nextRecord;
        } else {
          delete nextRecords[exhibitorId];
        }

        return {
          ...prev,
          records: nextRecords,
          lastModifiedAt: now,
        };
      });
    },
    [commitState]
  );

  const toggleFavorite = useCallback(
    (exhibitorId: string) => {
      updateRecord(exhibitorId, (rec) => ({
        ...rec,
        isFavorite: !rec.isFavorite,
      }));
    },
    [updateRecord]
  );

  const toggleVisited = useCallback(
    (exhibitorId: string) => {
      const now = new Date().toISOString();
      updateRecord(exhibitorId, (rec) => {
        const nextVisited = !rec.isVisited;
        return {
          ...rec,
          isVisited: nextVisited,
          visitedAt: nextVisited ? now : null,
        };
      });
    },
    [updateRecord]
  );

  const setPreResearchMemo = useCallback(
    (exhibitorId: string, text: string) => {
      updateRecord(exhibitorId, (rec) => ({
        ...rec,
        preResearchMemo: text,
      }));
    },
    [updateRecord]
  );

  const setMeetingMemo = useCallback(
    (exhibitorId: string, text: string) => {
      updateRecord(exhibitorId, (rec) => ({
        ...rec,
        meetingMemo: text,
      }));
    },
    [updateRecord]
  );

  const setQuestionAnswer = useCallback(
    (exhibitorId: string, questionId: string, answer: string) => {
      updateRecord(exhibitorId, (rec) => {
        const nextAnswers = { ...rec.questionAnswers };
        if (answer.length === 0) {
          delete nextAnswers[questionId];
        } else {
          nextAnswers[questionId] = answer;
        }
        return {
          ...rec,
          questionAnswers: nextAnswers,
        };
      });
    },
    [updateRecord]
  );

  const setRating = useCallback(
    (exhibitorId: string, rating: number | null) => {
      updateRecord(exhibitorId, (rec) => ({
        ...rec,
        rating,
      }));
    },
    [updateRecord]
  );

  const addCustomQuestion = useCallback(
    (exhibitorId: string, text: string, scope: 'exhibitor' | 'global') => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      const newQuestion: CustomQuestion = {
        id: generateId(scope === 'global' ? 'global-q' : 'custom-q'),
        text: trimmed,
        createdAt: now,
      };

      if (scope === 'global') {
        commitState((prev) => ({
          ...prev,
          globalCustomQuestions: [...prev.globalCustomQuestions, newQuestion],
          lastModifiedAt: now,
        }));
      } else {
        updateRecord(exhibitorId, (rec) => ({
          ...rec,
          customQuestions: [...rec.customQuestions, newQuestion],
        }));
      }
    },
    [commitState, updateRecord]
  );

  const deleteCustomQuestion = useCallback(
    (exhibitorId: string, questionId: string, scope: 'exhibitor' | 'global') => {
      const now = new Date().toISOString();
      if (scope === 'global') {
        commitState((prev) => {
          const nextRecords: Record<string, ExhibitorUserRecord> = {};
          for (const [id, rec] of Object.entries(prev.records)) {
            if (questionId in rec.questionAnswers) {
              const nextAnswers = { ...rec.questionAnswers };
              delete nextAnswers[questionId];
              const cleaned = { ...rec, questionAnswers: nextAnswers };
              if (hasRecordContent(cleaned)) {
                nextRecords[id] = cleaned;
              }
            } else {
              nextRecords[id] = rec;
            }
          }
          return {
            ...prev,
            records: nextRecords,
            globalCustomQuestions: prev.globalCustomQuestions.filter((q) => q.id !== questionId),
            lastModifiedAt: now,
          };
        });
      } else {
        updateRecord(exhibitorId, (rec) => {
          const nextAnswers = { ...rec.questionAnswers };
          delete nextAnswers[questionId];
          return {
            ...rec,
            customQuestions: rec.customQuestions.filter((q) => q.id !== questionId),
            questionAnswers: nextAnswers,
          };
        });
      }
    },
    [commitState, updateRecord]
  );

  const replaceUserState = useCallback(
    (nextState: UserState) => {
      const now = new Date().toISOString();
      commitState(() => ({
        ...nextState,
        lastModifiedAt: now,
      }));
    },
    [commitState]
  );

  const resetAllData = useCallback(() => {
    commitState(() => createEmptyUserState());
  }, [commitState]);

  const getRecord = useCallback(
    (exhibitorId: string): ExhibitorUserRecord => {
      return userState.records[exhibitorId] ?? createEmptyRecord();
    },
    [userState.records]
  );

  return {
    userState,
    storageWarning,
    lastSavedAt: userState.lastModifiedAt,
    getRecord,
    toggleFavorite,
    toggleVisited,
    setPreResearchMemo,
    setMeetingMemo,
    setQuestionAnswer,
    setRating,
    addCustomQuestion,
    deleteCustomQuestion,
    replaceUserState,
    resetAllData,
  };
}
