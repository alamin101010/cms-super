
import Papa from 'papaparse';
import type { RawClassRow, ParsedClass } from '@/types/class-creation';

function getField(row: RawClassRow, keys: string[]): string {
  for (const key of keys) {
    const val = row[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
    // Case-insensitive fallback
    const foundKey = Object.keys(row).find(k => k.toLowerCase() === key.toLowerCase());
    if (foundKey) {
      const v = row[foundKey];
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        return String(v).trim();
      }
    }
  }
  return '';
}

export function parseClassData(rawText: string): ParsedClass[] {
  if (!rawText.trim()) return [];

  // Try tab-separated first (Excel copy), fall back to comma-separated
  const delimiter = rawText.includes('\t') ? '\t' : ',';

  const result = Papa.parse<RawClassRow>(rawText.trim(), {
    header: true,
    delimiter,
    skipEmptyLines: true,
    transformHeader: (h: string) => h.trim().replace(/<br>/g, ' '),
    transform: (v: string) => v.trim(),
  });

  if (!result.data || result.data.length === 0) return [];

  // Group rows by the 4-column multi-directional key
  const groupMap = new Map<string, { rows: RawClassRow[]; programs: Set<string> }>();

  for (const row of result.data) {
    const course   = getField(row, ['Course', 'course']);
    const subject  = getField(row, ['Subject', 'subject']);
    const chapter  = getField(row, ['Chapter', 'chapter']);
    const topic    = getField(row, ['Topic', 'topic']);
    const program  = getField(row, ['Program', 'program']);

    // Skip rows that have no meaningful content
    if (!course && !subject && !chapter && !topic) continue;

    const key = `${course}|${subject}|${chapter}|${topic}`;

    if (!groupMap.has(key)) {
      groupMap.set(key, { rows: [row], programs: new Set(program ? [program] : []) });
    } else {
      const group = groupMap.get(key)!;
      group.rows.push(row);
      if (program) group.programs.add(program);
    }
  }

  const parsed: ParsedClass[] = [];

  groupMap.forEach(({ rows, programs }) => {
    // Use the first row as the canonical source for all non-program fields
    const row = rows[0];

    const programList = Array.from(programs).filter(Boolean);

    // Parse time range
    const rawClassTime = getField(row, ['Class Time', 'ClassTime', 'class_time', 'Duration']);
    let startTime = getField(row, ['Start Time', 'StartTime', 'start_time']);
    let endTime = '';

    if (rawClassTime.includes('-')) {
      const parts = rawClassTime.split('-').map(p => p.trim());
      if (parts.length >= 2) {
        if (!startTime) startTime = parts[0];
        endTime = parts[1];
      }
    } else if (rawClassTime.toLowerCase().includes('to')) {
        const parts = rawClassTime.split(/to/i).map(p => p.trim());
        if (parts.length >= 2) {
          if (!startTime) startTime = parts[0];
          endTime = parts[1];
        }
    }

    const date = getField(row, ['Class Date', 'ClassDate', 'class_date', 'Date']);
    const course = getField(row, ['Course', 'course']);
    const subject = getField(row, ['Subject', 'subject']);
    const joiningUrl = getField(row, ['Facebook Group Joining Link', 'Joining URL', 'JoiningURL', 'joining_url', 'Join URL', 'Join Link']);
    const title = getField(row, ['Title (Facebook / YT)/ OB Start Pin Comment', 'Title (Facebook / YT)', 'Title', 'title', 'Topic', 'topic']);
    const caption = getField(row, ['Caption (Facebook)/ OB End Pin Comment', 'Caption (Facebook)', 'Caption', 'caption']);
    const description = getField(row, ['Description', 'description']);
    const lectureSheet = getField(row, ['Lecture Sheet', 'lecture_sheet', 'LectureSheet']);

    const rawClassDiscussion = getField(row, ['Class Discussion']);
    const classDiscussion = rawClassDiscussion === '1' || rawClassDiscussion.toLowerCase() === 'yes' || rawClassDiscussion.toLowerCase() === 'true';

    const teacher1 = getField(row, ['Teacher 1', 'Teacher1', 'teacher_1']);
    const teacher2 = getField(row, ['Teacher 2 / Doubt Solver 1', 'Teacher 2/Doubt Solver 1', 'Teacher 2', 'Teacher2']);
    const teacher3 = getField(row, ['Teacher 3 / Doubt Solver 2 / Multiple Teacher', 'Teacher 3/Doubt Solver 2', 'Teacher 3', 'Teacher3']);

    const rawTeacherInbox = getField(row, ['Teacher Inbox']);
    const isTeacherInboxOn = rawTeacherInbox === '1' || rawTeacherInbox.toLowerCase() === 'true';

    const rawTenTen = getField(row, ['TenTen']);
    const isTenTenOn = rawTenTen === '1' || rawTenTen.toLowerCase() === 'true';

    let doubtSolve: 'None' | 'Teacher Inbox' | 'TenTen' | 'Both' = 'None';
    let doubtSolvingTeacher = '';

    if (isTeacherInboxOn && isTenTenOn) {
        doubtSolve = 'Both';
        doubtSolvingTeacher = teacher2;
    } else if (isTeacherInboxOn) {
        doubtSolve = 'Teacher Inbox';
        doubtSolvingTeacher = teacher2;
    } else if (isTenTenOn) {
        doubtSolve = 'TenTen';
    }
    
    const teachers = [teacher1, teacher2, teacher3].filter(Boolean);

    const rawStatus = getField(row, ['Class Status']);
    const status: 'Private' | 'Public' = rawStatus === '1' || rawStatus.toLowerCase() === 'private' ? 'Private' : 'Public';

    const rawVideoTranscription = getField(row, ['Video Transcription']);
    const generateTranscription = rawVideoTranscription === '1' || rawVideoTranscription.toLowerCase() === 'yes' || rawVideoTranscription.toLowerCase() === 'true';

    const classType = getField(row, ['Class Type']) || 'Live';

    // Build one mapping per program so multi-directional classes show all programs in edit
    const mappings = programList.length > 0
      ? programList.map(p => ({
          type: 'k12',
          program: p,
          course,
          subject,
          class: '',
        }))
      : [{ type: 'k12', program: '', course, subject, class: '' }];

    parsed.push({
      id: `cls-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      classCode:        getField(row, ['Class Code', 'ClassCode', 'class_code']),
      month:            getField(row, ['Month', 'month']),
      classDate:        date,
      classEndDate:     date, // Usually same day
      startTime:        startTime,
      endTime:          endTime,
      classTime:        rawClassTime,
      programs:         programList,
      course,
      subject,
      chapter:          getField(row, ['Chapter', 'chapter']),
      topic:            getField(row, ['Topic', 'topic']),
      teachers:         teachers,
      teacher1,
      teacher2,
      teacher3,
      doubtSolvingTeacher,
      platform:         getField(row, ['Platform', 'platform']),
      title,
      caption,
      description,
      contentDeveloper: getField(row, ['Content Developer', 'ContentDeveloper', 'content_developer']),
      remarks:          getField(row, ['Remarks', 'remarks', 'Notes']),
      joiningUrl:       joiningUrl || undefined,
      downloadUrl:      lectureSheet || undefined,
      isMultiDirectional: programList.length > 1,
      createdAt:        new Date().toISOString(),

      classType,
      doubtSolve,
      classDiscussion,
      status,
      generateTranscription,
      mappings,
    });
  });

  return parsed;
}
