import {useState} from 'react';

export function Assessment({value}) {
  const [expanded, setExpanded] = useState(false);
  const summary = value.summary || '';
  const long = summary.length > 135;
  return <div className="apps-assessment">
    <strong>{value.interviewerName}</strong>
    <div className="apps-assessment-score">
      <b>{value.rating}/5</b>
      <span>{value.recommendation === 'pass' ? 'Đề xuất đạt' : 'Đề xuất không đạt'}</span>
    </div>
    <p>{long && !expanded ? summary.slice(0,135).trimEnd()+'…' : summary}</p>
    {long && <button type="button" className="apps-expand" aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}>{expanded ? 'Thu gọn' : 'Xem đầy đủ'}</button>}
  </div>;
}
