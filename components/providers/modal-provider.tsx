"use client";

import { useEffect, useState } from "react";

import { SettingsModal } from "@/components/modals/settings-modal";
import { CoverImageModal } from "@/components/modals/cover-image-modal";
import { TemplateModal } from "@/components/modals/template-modal";
import { OnboardingModal } from "@/components/modals/onboarding-modal";
import { ProfileSettingsModal } from "@/components/modals/profile-settings-modal";
import { CreateDesignModal } from "@/components/modals/create-design-modal";

export const ModalProvider = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }
  
  return (
    <>
      <SettingsModal />
      <CoverImageModal />
      <TemplateModal />
      <OnboardingModal />
      <ProfileSettingsModal />
      <CreateDesignModal />
    </>
  );
};
