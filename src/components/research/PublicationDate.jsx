import { articleHeaderDate } from "@/lib/articleHeaderDate.mjs";

export default function PublicationDate({ item, className }) {
  const date = articleHeaderDate(item);
  if (!date) return null;
  return <time className={className} dateTime={date.iso}>{date.label}</time>;
}
