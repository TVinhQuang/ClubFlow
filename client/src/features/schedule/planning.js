// Working-copy helpers for the C8 screen. Every rule comes from shared/schedule.js; nothing here
// decides overlaps, reasons or warnings on its own. Owner: Nguyễn Thái Cường — 24127336.
import {addMinutes,evaluateRows,startTimes} from '../../../../shared/schedule.js';

export const STATE_LABELS={proposed:'Đề xuất',unassigned:'Chưa xếp',conflict:'Xung đột'};
export const KIND_LABELS={applicant:'trùng ứng viên',interviewer:'trùng người phỏng vấn',room:'trùng phòng'};
export const timeOf=value=>value?value.slice(11,16):'';
export const span=row=>row.startsAt?timeOf(row.startsAt)+'–'+timeOf(row.endsAt):'Chưa có giờ';

/** {applicationId: placement|null} from the rows of an API answer. */
export function placementsOf(rows) {
  const map={};
  for (const row of rows) map[row.applicationId]=row.startsAt?{startsAt:row.startsAt,endsAt:row.endsAt,roomId:row.roomId,interviewerId:row.interviewerId}:null;
  return map;
}

export function samePlacements(a,b) {
  const keys=new Set([...Object.keys(a),...Object.keys(b)]);
  for (const key of keys) {
    const x=a[key]??null,y=b[key]??null;
    if (!x||!y) { if (x!==y) return false; continue; }
    if (x.startsAt!==y.startsAt||x.roomId!==y.roomId||x.interviewerId!==y.interviewerId) return false;
  }
  return true;
}

/** The entries shared/schedule.js needs: the API rows with the working copy's placements. */
export const entriesOf=(rows,placements)=>rows.map(row=>({
  applicationId:row.applicationId,applicantId:row.applicantId,studentName:row.studentName,
  positionId:row.positionId,positionName:row.positionName,slotIds:row.slotIds,placement:placements[row.applicationId]??null
}));

export const evaluateWorking=(view,placements)=>evaluateRows({
  entries:entriesOf(view.rows,placements),interviewers:view.interviewers,rooms:view.rooms,slots:view.slots,settings:view.schedule.settings
});

export const placementFor=(view,choice)=>choice?{...choice,endsAt:addMinutes(choice.startsAt,view.schedule.settings.duration)}:null;

/** Every row as it would be after applying a choice ({startsAt, interviewerId, roomId} or null) to one application. */
export function previewRows(view,placements,applicationId,choice) {
  return evaluateWorking(view,{...placements,[applicationId]:placementFor(view,choice)});
}

/** The row as it would be after applying a choice. */
export function preview(view,placements,applicationId,choice) {
  return previewRows(view,placements,applicationId,choice).find(row=>row.applicationId===applicationId);
}

/** "A02 · trùng ứng viên (10:00–10:20)": the time is read from the other row among the rows shown. */
export function conflictLabel(conflict,rows) {
  const other=rows.find(row=>row.applicationId===conflict.applicationId);
  return conflict.applicationId+' · '+KIND_LABELS[conflict.kind]+(other?.startsAt?' ('+span(other)+')':'');
}

export const qualifiedFor=(view,positionId)=>view.interviewers.filter(iv=>iv.positionIds.includes(positionId));

/** First choice that leaves the row Proposed (preferably with no warning), in start/interviewer/room order. */
export function suggest(view,placements,row) {
  let fallback=null;
  for (const startsAt of startTimes(view.schedule.settings)) {
    for (const iv of qualifiedFor(view,row.positionId)) {
      for (const room of view.rooms) {
        const choice={startsAt,interviewerId:iv.id,roomId:room.id};
        const result=preview(view,placements,row.applicationId,choice);
        if (result.state!=='proposed') continue;
        if (!result.warnings.length) return choice;
        fallback??=choice;
      }
    }
  }
  return fallback;
}

/** The PUT body: every placed application, in the order of the rows. */
export const bodyRows=(rows,placements)=>rows.filter(row=>placements[row.applicationId]).map(row=>{
  const p=placements[row.applicationId];
  return {applicationId:row.applicationId,startsAt:p.startsAt,roomId:p.roomId,interviewerId:p.interviewerId};
});

export function countStates(rows) {
  return {
    total:rows.length,
    proposed:rows.filter(row=>row.state==='proposed').length,
    unassigned:rows.filter(row=>row.state==='unassigned').length,
    conflict:rows.filter(row=>row.state==='conflict').length
  };
}
