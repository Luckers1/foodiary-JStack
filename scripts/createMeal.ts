import { promises as fs } from 'fs';
import path from 'path';

const API_URL = 'https://api.slyfer.com.br/meals';
const TOKEN = 'eyJraWQiOiJocDVtem42VjlpRU42T0k3eitya3dDRXRybWVNUXh5aXlqdEdOMks1aUh3PSIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiIxMzdjOGEwYS0wMDkxLTcwYWQtYmRkMC0xM2Y1MGRlMjQ0Y2MiLCJpc3MiOiJodHRwczovL2NvZ25pdG8taWRwLnNhLWVhc3QtMS5hbWF6b25hd3MuY29tL3NhLWVhc3QtMV9Ta1prVmxpWkUiLCJjbGllbnRfaWQiOiI1MzJvZm0ydTAwZHJ2dnIwbHQ0cnRlMWE2dSIsIm9yaWdpbl9qdGkiOiJlOTNlM2JjNS0xMDJjLTQxY2UtOTA4MS1mZWEyZmU1Yjc3NTEiLCJpbnRlcm5hbElkIjoiM0dYckt6NjY1UFRiOG9RY3RCWXBnazdqUDRFIiwiZXZlbnRfaWQiOiJmOTlmZWQwNC0zMjBiLTRhNjEtOTFkNC1kYmE2ZjNiNTY2MWQiLCJ0b2tlbl91c2UiOiJhY2Nlc3MiLCJzY29wZSI6ImF3cy5jb2duaXRvLnNpZ25pbi51c2VyLmFkbWluIiwiYXV0aF90aW1lIjoxNzg0NTU3ODA1LCJleHAiOjE3ODQ2MDEwMDUsImlhdCI6MTc4NDU1NzgwNiwianRpIjoiZmVkN2FjNjMtMDBkNi00Yjg4LTlkYjctMTlhYWZjYmVkZTVlIiwidXNlcm5hbWUiOiIxMzdjOGEwYS0wMDkxLTcwYWQtYmRkMC0xM2Y1MGRlMjQ0Y2MifQ.auCmlUXuoHQg5tkzck9vc34UiA6l3W5tema0KGvX7xWt7y-AqVDX-EybPkLhE7h-m7buA4WPBvoXdjphA8zI9a1OeQQqEzc0Tv186qzn8Sxmo1KB1rJGcivyPlLpTTi2yF-DHyP5LMUyfibxS6T2L-YVrMXIXJfMgvHXaouKBz-M_4rXmtwEK0bdxLLCQYeBGWolN6zqF5YI6W8ckwY4w-ZuteSmoVsWkFZCRLDEFSWC-ngtT9ZimyMjdZ-ax-cRC6xLORmS8O0lKz2JZFBsgDIJc_oRIi7fjU0P-mR1JwrOzrEyn177nFZyXY-IUSQYFjZ5MU7dVcT_yYqDxpRBrg';

interface IPresignResponse {
  uploadSignature: string;
}

interface IPresignDecoded {
  url: string;
  fields: Record<string, string>;
}

async function readFile(filePath: string, type: 'audio/m4a' | 'image/jpeg'): Promise<{
  data: Buffer;
  size: number;
  type: string;
}> {
  console.log(`🔍 Reading file from disk: ${filePath}`);
  const data = await fs.readFile(filePath);
  return {
    data,
    size: data.length,
    type,
  };
}

async function createMeal(
  fileType: string,
  fileSize: number,
): Promise<IPresignDecoded> {
  console.log(`🚀 Requesting presigned POST for ${fileSize} bytes of type ${fileType}`);
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({ file: { type: fileType, size: fileSize } }),
  });

  if (!res.ok) {
    throw new Error(`Failed to get presigned POST: ${res.status} ${res.statusText}`);
  }

  const json = (await res.json()) as IPresignResponse;
  const decoded = JSON.parse(
    Buffer.from(json.uploadSignature, 'base64').toString('utf-8'),
  ) as IPresignDecoded;

  console.log('✅ Received presigned POST data');
  return decoded;
}

function buildFormData(
  fields: Record<string, string>,
  fileData: Buffer,
  filename: string,
  fileType: string,
): FormData {
  console.log(`📦 Building FormData with ${Object.keys(fields).length} fields and file ${filename}`);
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value);
  }
  const arrayBuffer = fileData.buffer.slice(
    fileData.byteOffset,
    fileData.byteOffset + fileData.byteLength,
  ) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], { type: fileType });
  form.append('file', blob, filename);
  return form;
}

async function uploadToS3(url: string, form: FormData): Promise<void> {
  console.log(`📤 Uploading to S3 at ${url}`);
  const res = await fetch(url, {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`S3 upload failed: ${res.status} ${res.statusText} — ${text}`);
  }

  console.log('🎉 Upload completed successfully');
}

async function uploadFile(filePath: string, fileType: 'audio/m4a' | 'image/jpeg'): Promise<void> {
  try {
    const { data, size, type } = await readFile(filePath, fileType);
    const { url, fields } = await createMeal(type, size);
    const form = buildFormData(fields, data, path.basename(filePath), type);
    await uploadToS3(url, form);
  } catch (err) {
    console.error('❌ Error during uploadFile:', err);
    throw err;
  }
}

uploadFile(
  path.resolve(__dirname, 'assets', 'refeicao.jpg'),
  'image/jpeg',
).catch(() => process.exit(1));
