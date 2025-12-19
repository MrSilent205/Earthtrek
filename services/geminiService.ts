
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeHealthAndNutrition = async (healthData: any) => {
  const prompt = `Dựa trên các chỉ số sức khỏe sau: 
  Số bước chân: ${healthData.steps}, 
  Thời gian vận động: ${healthData.exerciseTimeMinutes} phút, 
  Calo tiêu thụ: ${healthData.calories},
  Nhịp tim: ${healthData.heartRate} bpm.
  
  Hãy cung cấp một bản phân tích ngắn gọn về cường độ hoạt động và đề xuất một chế độ dinh dưỡng cụ thể để phục hồi hoặc chuẩn bị cho chuyến đi tiếp theo. 
  Yêu cầu: Viết bằng tiếng Việt, súc tích và mang tính động viên. Trả về định dạng JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            intensity: { type: Type.STRING },
            nutritionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["analysis", "intensity", "nutritionPlan"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Lỗi phân tích sức khỏe AI:", error);
    return null;
  }
};

export const getTrainingRouteSuggestion = async (stats: any) => {
  const prompt = `Người dùng hiện tại đạt ${stats.steps} bước/ngày và tập luyện ${stats.exerciseTimeMinutes} phút. 
  Hãy đề xuất một lộ trình luyện tập (với thời gian và cường độ) trong 7 ngày tới để chuẩn bị cho một chuyến trekking leo núi. 
  Trả về định dạng JSON gồm danh sách các ngày.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestion: { type: Type.STRING },
            schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  activity: { type: Type.STRING },
                  intensity: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Lỗi đề xuất lộ trình AI:", error);
    return null;
  }
};
