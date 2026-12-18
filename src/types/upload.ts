/** POST /uploads response. */
export interface UploadResult {
  signed_id: string;
  url: string;
  width: number;
  height: number;
  content_type: string;
  byte_size: number;
}
