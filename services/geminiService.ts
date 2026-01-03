
import { GoogleGenAI } from "@google/genai";
import { CostCenter, Transaction } from "../types";

export async function getFinancialAnalysis(centers: CostCenter[], transactions: Transaction[]) {
  // Always create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    بصفتك مستشار مالي خبير، قم بتحليل البيانات التالية:
    مراكز التكلفة: ${JSON.stringify(centers.map(c => ({ name: c.name, budget: c.budget, spent: c.spent, revenue: c.revenue })))}
    المعاملات: ${JSON.stringify(transactions.slice(-20))}
    
    المطلوب:
    1. تحليل "معدل الحرق" (Burn Rate) للميزانية.
    2. تحديد أخطر 3 نقاط ضعف مالي.
    3. تقديم 3 توصيات استراتيجية لزيادة الربحية بنسبة 15%.
    أجب باحترافية باللغة العربية وبتنسيق Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "فشل الاتصال بالذكاء الاصطناعي لتحليل التقرير.";
  }
}

export async function getQuickReportInsight(reportSummary: any) {
  // Always create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `حلل هذا الملخص المالي السريع لتقرير اليوم وقدم ملاحظة واحدة ذكية جداً (One Liner Insight): ${JSON.stringify(reportSummary)}`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch {
    return "راقب معدل المصروفات الجارية بدقة.";
  }
}
