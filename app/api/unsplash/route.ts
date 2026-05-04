import { NextResponse } from "next/server";

const DEFAULT_COUNT = 50;
const DEFAULT_COLLECTION_IDS = "317099"; // Architecture, Design, etc.

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");

  const accessKey = process.env.UNSPLASH_ACCESS_KEY;

  if (!accessKey) {
    return new NextResponse("Unsplash Access Key is missing", { status: 500 });
  }

  try {
    let url = `https://api.unsplash.com/photos/random?count=${DEFAULT_COUNT}&client_id=${accessKey}&collections=${DEFAULT_COLLECTION_IDS}`;

    if (query) {
      url = `https://api.unsplash.com/search/photos?query=${query}&per_page=${DEFAULT_COUNT}&client_id=${accessKey}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    const results = query ? data.results : data;

    return NextResponse.json(results);
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
