import "server-only";
import tracks from "./narration.json";

export async function releasedNarration(client) {
  if(!client) return {};
  try {
    const {data,error}=await client.from("learn_lesson_narration")
      .select("lesson").eq("module","pharmacy-practice");
    if(error || !data) return {};
    return Object.fromEntries(data.filter(({lesson})=>Object.hasOwn(tracks,lesson))
      .map(({lesson})=>[lesson, tracks[lesson].transcript]));
  } catch {
    // Temporary audio unavailability must never block the lesson or progress.
    return {};
  }
}
