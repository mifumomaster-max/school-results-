'use server';
/**
 * @fileOverview A Genkit flow for generating AI-powered constructive feedback for students.
 *
 * - generateAIStudentFeedback - A function that handles the generation of student feedback.
 * - AIStudentFeedbackGenerationInput - The input type for the generateAIStudentFeedback function.
 * - AIStudentFeedbackGenerationOutput - The return type for the generateAIStudentFeedback function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AIStudentFeedbackGenerationInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  subjectName: z.string().describe('The name of the subject.'),
  grades: z.array(z.number()).describe('An array of numerical grades for the student in this subject.'),
  averageGrade: z.number().describe('The calculated average grade for the student in this subject.'),
  classAverage: z.number().describe('The class average grade for this subject, for comparison.'),
});
export type AIStudentFeedbackGenerationInput = z.infer<typeof AIStudentFeedbackGenerationInputSchema>;

const AIStudentFeedbackGenerationOutputSchema = z.object({
  feedback: z.string().describe('The generated concise, constructive feedback for the student.'),
});
export type AIStudentFeedbackGenerationOutput = z.infer<typeof AIStudentFeedbackGenerationOutputSchema>;

export async function generateAIStudentFeedback(input: AIStudentFeedbackGenerationInput): Promise<AIStudentFeedbackGenerationOutput> {
  return aiStudentFeedbackGenerationFlow(input);
}

const aiStudentFeedbackPrompt = ai.definePrompt({
  name: 'aiStudentFeedbackPrompt',
  input: { schema: AIStudentFeedbackGenerationInputSchema },
  output: { schema: AIStudentFeedbackGenerationOutputSchema },
  prompt: `You are an educational assistant tasked with providing constructive and personalized feedback to students based on their academic performance.
Analyze the following student data and generate concise, encouraging feedback focusing on strengths, areas for improvement, and actionable suggestions.

Student Name: {{{studentName}}}
Subject: {{{subjectName}}}
Student Grades: {{{grades}}}
Student Average Grade: {{{averageGrade}}}
Class Average Grade: {{{classAverage}}}

Based on this information, provide feedback that:
- Acknowledges their performance.
- Identifies specific areas of strength or areas where they might be struggling (e.g., consistency, understanding of certain concepts if grades vary greatly).
- Offers concrete, actionable advice for improvement.
- Maintains a positive and supportive tone.
- Is approximately 3-5 sentences long.

Example Output:
"[Student Name], your performance in [Subject Name] is commendable, especially your strong grasp of [specific concept if evident from grades]. To further improve, consider focusing on [area for improvement] by [actionable suggestion]. Keep up the great effort!"
`,
});

const aiStudentFeedbackGenerationFlow = ai.defineFlow(
  {
    name: 'aiStudentFeedbackGenerationFlow',
    inputSchema: AIStudentFeedbackGenerationInputSchema,
    outputSchema: AIStudentFeedbackGenerationOutputSchema,
  },
  async (input) => {
    const { output } = await aiStudentFeedbackPrompt(input);
    return output!;
  },
);
