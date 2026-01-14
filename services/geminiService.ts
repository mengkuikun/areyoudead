
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateEmergencyAlert = async (
  userName: string,
  lastCheckin: string,
  customMsg: string
) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `你是一位专业且充满同理心的安全助理。请为用户 ${userName} 生成一条发送给其紧急联系人的通知。
      该用户已有一段时间未在“活着吗”App中签到，最后签到时间为：${lastCheckin}。
      用户预设备注：${customMsg}。
      要求：文案应严肃、专业且温和，陈述事实而非武断猜测。请建议联系人尝试联系该用户以确认其安全。请直接输出中文内容。`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Alert Generation Failed", error);
    return `紧急提醒：${userName} 的安全签到已中断。最后一次平安确认是在 ${lastCheckin}。请在方便时尝试与其取得联系。`;
  }
};

export const getHealthQuote = async () => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "请作为一名贴心的生活伙伴，为独居人士提供一句简短（15字内）、温暖且充满力量的中文问候或安全提醒。",
      config: {
        temperature: 0.8,
        topP: 0.9,
      }
    });
    return response.text || "照顾好自己，世界有人牵挂你。";
  } catch (error) {
    return "照顾好自己，世界有人牵挂你。";
  }
};
