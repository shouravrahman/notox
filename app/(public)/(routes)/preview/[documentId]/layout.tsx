import { Metadata } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export async function generateMetadata({
  params
}: {
  params: { documentId: Id<"documents"> }
}): Promise<Metadata> {
  let title = "Notox Document";
  let description = "A connected workspace document built with Notox.";
  let coverImage = "/logo.svg";

  try {
    const document = await fetchQuery(api.documents.getById, {
      documentId: params.documentId
    });
    if (document) {
      title = document.title;
      if (document.coverImage) coverImage = document.coverImage;
    }
  } catch (error) {
    // Error could be unauthenticated, fallback to generic title
  }

  return {
    title: title,
    description: description,
    openGraph: {
      title: title,
      description: description,
      images: [
        { url: coverImage }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: description,
      images: [coverImage],
    }
  };
}

export default function DocumentLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
