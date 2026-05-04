"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Layout, Presentation, Globe } from "lucide-react";
import Link from "next/link";

interface ProfilePageProps {
  params: {
    username: string;
  };
}

const ProfilePage = ({ params }: ProfilePageProps) => {
  const profileData = useQuery(api.profiles.getByUsername, {
    username: params.username,
  });

  if (profileData === undefined) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4 pt-20">
        <Skeleton className="h-20 w-20 rounded-full" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-20 w-[60%] mx-auto" />
      </div>
    );
  }

  if (profileData === null) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4 pt-20">
        <h2 className="text-xl font-medium">Profile not found</h2>
        <Link href="/" className="text-primary hover:underline">
          Go back home
        </Link>
      </div>
    );
  }

  const { profile, documents } = profileData;

  return (
    <div className="min-h-full pb-40">
      <div className="bg-muted/50 py-20 px-4">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-4">
          <Avatar className="h-24 w-24 border-4 border-background">
            <AvatarImage src={profile.avatarUrl || "/logo.svg"} />
          </Avatar>
          <div className="space-y-1">
            <h1 className="text-3xl font-bold">@{profile.username}</h1>
            {profile.bio && (
              <p className="text-muted-foreground max-w-lg mx-auto italic">
                &ldquo;{profile.bio}&rdquo;
              </p>
            )}
          </div>
          <div className="flex items-center gap-x-2 text-xs text-muted-foreground pt-2">
            <Globe className="h-3 w-3" />
            <span>Public Creator Portfolio</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold">Published Work ({documents.length})</h2>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-lg border-2 border-dashed">
            <p className="text-muted-foreground">No public documents shared yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((doc) => (
              <Link key={doc._id} href={`/preview/${doc._id}`}>
                <Card className="hover:shadow-lg transition group overflow-hidden">
                  <div className="h-32 bg-muted relative">
                    {doc.coverImage ? (
                      <img 
                        src={doc.coverImage} 
                        className="object-cover w-full h-full opacity-60 group-hover:opacity-100 transition" 
                        alt="Cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground opacity-20">
                        <FileText className="h-10 w-10" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm p-1 rounded">
                      {doc.type === "canvas" ? (
                        <Layout className="h-4 w-4" />
                      ) : doc.isBoard ? (
                        <Presentation className="h-4 w-4" />
                      ) : (
                        <FileText className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-bold truncate group-hover:text-primary transition">
                      {doc.icon && <span className="mr-2">{doc.icon}</span>}
                      {doc.title}
                    </h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) }
      </div>
    </div>
  );
};

export default ProfilePage;
