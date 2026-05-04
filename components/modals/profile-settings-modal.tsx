"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader
} from "@/components/ui/dialog";
import { useProfileSettings } from "@/hooks/use-profile-settings";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";

export const ProfileSettingsModal = () => {
  const profileSettings = useProfileSettings();
  const upsertProfile = useMutation(api.profiles.upsertProfile);
  const initialProfile = useQuery(api.profiles.getProfileByUserId);

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialProfile) {
      setUsername(initialProfile.username || "");
      setBio(initialProfile.bio || "");
    }
  }, [initialProfile]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await upsertProfile({
        username: username.toLowerCase().trim(),
        bio,
      });
      toast.success("Profile updated!");
      profileSettings.onClose();
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={profileSettings.isOpen} onOpenChange={profileSettings.onClose}>
      <DialogContent>
        <DialogHeader className="border-b pb-3">
          <h2 className="text-lg font-medium">
            Creator Profile
          </h2>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Username</Label>
            <Input
              disabled={isSubmitting}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="shourav"
              required
              pattern="^[a-zA-Z0-9_-]+$"
              title="Only letters, numbers, underscores, and hyphens are allowed."
            />
            <p className="text-[0.7rem] text-muted-foreground">
              This will be your public URL: notox.com/profile/{username || "username"}
            </p>
          </div>
          <div className="space-y-1">
            <Label>Bio</Label>
            <Textarea
              disabled={isSubmitting}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Content creator & visual strategist..."
              className="resize-none"
            />
          </div>
          <div className="pt-3 flex items-center justify-end gap-x-2">
            <Button
              disabled={isSubmitting}
              variant="ghost"
              onClick={profileSettings.onClose}
              type="button"
            >
              Cancel
            </Button>
            <Button
              disabled={isSubmitting}
              type="submit"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
