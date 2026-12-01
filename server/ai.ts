import { GoogleGenAI } from '@google/genai';

export type AiAssistTask =
  | 'write_content'
  | 'improve_content'
  | 'seo_meta'
  | 'category_desc'
  | 'generate_faqs'
  | 'layout_improvements'
  | 'image_suggestions'
  | 'accessibility_perf_audit';

export interface AiAssistInput {
  task: AiAssistTask;
  language: 'en' | 'ta' | 'si';
  context: string;
  targetField?: string;
}

export async function runCmsAiAssist(input: AiAssistInput): Promise<{
  draft: string;
  disclaimer: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      draft:
        'AI Assistant draft generator requires GEMINI_API_KEY in server environment secrets. You can continue editing all CMS fields manually.',
      disclaimer: 'Draft only — requires admin approval before publishing.',
    };
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const langLabel =
    input.language === 'ta' ? 'Tamil (தமிழ்)' : input.language === 'si' ? 'Sinhala (සිංහල)' : 'English';

  const taskPrompts: Record<AiAssistTask, string> = {
    write_content: `Write clear, persuasive, high-craft website copy in ${langLabel} for AAC Royal Art Creation based on this context:`,
    improve_content: `Refine and elevate the clarity, tone, and conversion focus of this website text in ${langLabel} without fabricating claims or prices:`,
    seo_meta: `Generate a concise SEO Meta Title (under 60 chars), Meta Description (under 155 chars), and 6 relevant keywords in ${langLabel} for:`,
    category_desc: `Write a crisp, high-converting category headline and 1-2 sentence description in ${langLabel} for:`,
    generate_faqs: `Generate 4 helpful, transparent Question & Answer pairs in ${langLabel} suitable for AEO (Answer Engine Optimization) for:`,
    layout_improvements: `Suggest 4 actionable UI/UX layout, visual hierarchy, and glow/motion refinements for this section context:`,
    image_suggestions: `Suggest 4 specific photography/artwork art-direction prompts, focal points, and ALT descriptions in ${langLabel} for:`,
    accessibility_perf_audit: `Perform an accessibility (WCAG AA contrast, keyboard focus, ALT tags) and mobile performance review checklist for:`,
  };

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `${taskPrompts[input.task]}\n\n${input.context}\n\nKeep the output clean, practical, and ready for an administrator to review as a draft.`,
  });

  const draft = response.text?.trim() || 'No draft text returned. Please refine your prompt and try again.';
  return {
    draft,
    disclaimer: 'Draft generated for review — nothing is auto-published without your explicit approval.',
  };
}
