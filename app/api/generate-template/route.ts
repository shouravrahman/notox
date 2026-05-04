import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, image, type = "canvas" } = body;

    if (!prompt) {
      return new NextResponse("Prompt is required", { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new NextResponse("GEMINI_API_KEY is not configured", { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    // ─── System Instructions ──────────────────────────────────────────────────
    let systemInstruction = "";

    if (type === "canvas") {
      systemInstruction = `
You are an expert Fabric.js template engineer.
Output ONLY a single, valid JSON string for a Fabric.js 7.3.1 canvas.
Schema: { "version": "7.3.1", "objects": [ ... ] }
Common dimensions: Instagram (1080x1080), YouTube (1280x720), Presentation (1920x1080).
ALWAYS Include a background rectangle (type: "rect", name: "clip") that exactly matches the canvas width and height, positioned at center (left: width/2, top: height/2).
Ensure all objects are centered and proportionally sized to fill the layout.
If an image is provided, mimic its layout and design exactly.
`;
    } else if (type === "board") {
      systemInstruction = `
You are a whiteboard layout engineer.
Output ONLY a valid JSON string for a Liveblocks layers map.
Format: { "layerIds": ["id1", "id2"], "layers": { "id1": { "type": 1, "x": 0, "y": 0, "width": 100, "height": 100, "fill": {"r":255, "g":255, "b":255} }, ... } }
Layer Types: 1 (Rectangle), 2 (Ellipse), 4 (Note), 5 (Text), 6 (Arrow).
Note (Type 4) should have a 'value' property for text.
Text (Type 5) should have a 'value' property.
Arrow (Type 6) requires startId/endId or specific points, but prefer Rects/Notes for layouts.
Create a structured brainstorming or flowchart layout based on the prompt.
`;
    } else if (type === "notion") {
      systemInstruction = `
You are a Notion-style document engineer.
Output ONLY a valid JSON string for a BlockNote JSON block array.
Example: [ { "type": "heading", "props": { "level": 1 }, "content": "Title" }, { "type": "paragraph", "content": "Text" } ]
Supported Types: heading (level 1-3), paragraph, bulletListItem, numberedListItem, checkListItem (props: {checked: boolean}), codeBlock (props: {language: string}).
Generate a professional, well-structured document based on the prompt.
`;
    }

    const parts: any[] = [{ text: `${systemInstruction}\n\nUSER PROMPT: ${prompt}` }];

    if (image) {
      try {
        const [meta, base64Data] = image.split(",");
        const mimeType = meta.replace("data:", "").replace(";base64", "");
        parts.push({
          inlineData: {
            data: base64Data,
            mimeType,
          },
        });
      } catch (err) {
        console.warn("Failed to parse image data format");
      }
    }

    const result = await model.generateContent({
      contents: [
        { role: "user", parts }
      ],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      }
    });

    const responseText = result.response.text();
    
    // Safety check parsing
    let parsedJson;
    try {
      parsedJson = JSON.parse(responseText);
    } catch (e) {
      return new NextResponse("Gemini did not return valid JSON", { status: 500 });
    }

    return NextResponse.json({ json: JSON.stringify(parsedJson) });

  } catch (error) {
    console.error("[GEMINI_GENERATE_ERROR]", error);
    return new NextResponse("Internal API Error", { status: 500 });
  }
}
