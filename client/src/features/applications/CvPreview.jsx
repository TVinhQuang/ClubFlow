import {useEffect,useState} from 'react';
import {Resource} from '../../shared/ui.jsx';

function PdfFrame({blob,applicationId}) {
  const [url,setUrl]=useState(null);

  useEffect(()=>{
    const objectUrl=URL.createObjectURL(blob);
    setUrl(objectUrl);
    return ()=>URL.revokeObjectURL(objectUrl);
  },[blob]);

  if (!url) return <p role="status">Đang chuẩn bị bản xem trước CV…</p>;
  return <>
    <iframe className="apps-cv-preview" src={url} title={'Xem trước CV '+applicationId}/>
    <a className="button secondary small" href={url} target="_blank" rel="noopener">Mở PDF trong tab mới</a>
  </>;
}

export function CvPreview({applicationId,fileName}) {
  return <div className="apps-cv-box">
    <span>{fileName}</span>
    <Resource path={'/api/applications/'+encodeURIComponent(applicationId)+'/cv'}>
      {blob=><PdfFrame blob={blob} applicationId={applicationId}/>}
    </Resource>
  </div>;
}
