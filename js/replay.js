// A shot link always refers to the original bounce. A chapter link refers to the
// extended video, which revisits earlier shots and ends with a whole-point recap.
export function momentAt(time, shots, chapters = []) {
  const chapter = chapters.findLast(c => time >= c.start);
  if (chapter) return {chapter, shot:shots[chapter.shot - 1]};
  return {shot:shots.findLast(s => time >= s.contact) ?? shots[0]};
}

export function fragment({chapter, shot}) {
  if (chapter) return chapter.shot ? '#review-'+chapter.shot : '#summary';
  return '#shot-'+shot.id;
}

export function linkedTime(hash, shots, chapters = []) {
  const chapter = chapters.find(c => fragment({chapter:c}) === hash);
  if (chapter) return chapter.start;
  return shots.find(s => fragment({shot:s}) === hash)?.bounce;
}

export function switchTime(time, shots, chapters = []) {
  const {chapter, shot} = momentAt(time, shots, chapters);
  return chapter ? (shot ?? shots.at(-1)).bounce : time;
}
