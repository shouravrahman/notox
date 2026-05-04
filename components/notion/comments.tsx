"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageSquare, Send, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Comment {
  id: string;
  content: string;
  createdAt: number;
  author: string;
}

export const Comments = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [value, setValue] = useState("");

  const onSubmit = () => {
    if (!value) return;

    const newComment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      content: value,
      createdAt: Date.now(),
      author: "Me",
    };

    setComments([...comments, newComment]);
    setValue("");
  };

  return (
    <div className="hidden xl:block w-80 shrink-0 border-l px-4 py-8 overflow-y-auto max-h-screen sticky top-0 bg-background">
      <div className="flex items-center gap-x-2 mb-6">
        <MessageSquare className="h-5 w-5 text-muted-foreground" />
        <h3 className="font-semibold text-lg">Comments</h3>
      </div>

      <div className="space-y-6 mb-8">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground italic">
            No comments yet. Start the conversation!
          </p>
        )}
      </div>

      <div className="sticky bottom-0 bg-background pt-4 border-t">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Add a comment..."
          className="w-full min-h-[80px] p-3 text-sm bg-muted/50 rounded-md border-none focus:ring-1 focus:ring-primary resize-none mb-2"
        />
        <Button 
          onClick={onSubmit} 
          disabled={!value}
          size="sm" 
          className="w-full"
        >
          <Send className="h-4 w-4 mr-2" />
          Comment
        </Button>
      </div>
    </div>
  );
};

const CommentItem = ({ comment }: { comment: Comment }) => {
  return (
    <div className="flex gap-x-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src="" />
        <AvatarFallback>
          <User className="h-4 w-4" />
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-x-2">
          <span className="text-xs font-semibold">{comment.author}</span>
          <span className="text-[10px] text-muted-foreground">
            {new Date(comment.createdAt).toLocaleDateString()}
          </span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {comment.content}
        </p>
      </div>
    </div>
  );
};
