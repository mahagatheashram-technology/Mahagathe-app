import { coreQuestions, likertOptions } from '../lib/questions';

/** The 24 core questions from the Gunometer source, in order. */
export const gunaQuestionCount = coreQuestions.length;
export const questionAt = (index: number) => coreQuestions[index];
export const likert = likertOptions;
