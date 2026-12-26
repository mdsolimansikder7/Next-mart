"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

type ProfileEditorProps = {
  name: string;
  image?: string | null;
  phone?: string;
  bio?: string;
  website?: string;
  onSaved?: () => void;
};

export function ProfileEditor({ name, image, phone = "", bio = "", website = "", onSaved }: ProfileEditorProps) {
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const result = await authClient.updateUser({
        name: String(form.get("name") || "").trim(),
        image: String(form.get("image") || "").trim() || null,
        phone: String(form.get("phone") || "").trim(),
        bio: String(form.get("bio") || "").trim(),
        website: String(form.get("website") || "").trim(),
      });
      if (result.error) {
        toast.error(result.error.message || "We couldn’t update your profile.");
        return;
      }
      toast.success("Your profile has been updated.");
      onSaved?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn’t update your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="profile-editor" onSubmit={submit}>
      <label>
        Display name
        <input name="name" required maxLength={100} defaultValue={name} />
      </label>
      <label>
        Profile photo URL
        <input name="image" type="url" maxLength={2000} defaultValue={image ?? ""} placeholder="https://example.com/photo.jpg" />
      </label>
      <label>
        Website
        <input name="website" type="url" maxLength={300} defaultValue={website} placeholder="https://your-site.com" />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" maxLength={30} defaultValue={phone} placeholder="+880 1XXX-XXXXXX" />
      </label>
      <label className="profile-editor-full">
        Bio
        <textarea name="bio" rows={3} maxLength={1000} defaultValue={bio} placeholder="Tell the community a little about yourself..." />
      </label>
      <button className="button button-primary" type="submit" disabled={saving}>
        {saving ? <LoaderCircle className="ai-spinner" size={15} /> : <Save size={15} />} Save profile
      </button>
    </form>
  );
}
