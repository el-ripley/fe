export interface UserFile {
  id: string;
  file_name: string;
  display_name: string | null;
  file_type: "image" | "video";
  file_size: number;
  file_url: string;
  thumbnail_url: string | null;
  created_at: number;
}
