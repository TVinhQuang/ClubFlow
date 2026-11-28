import {Link} from 'react-router-dom';
import {dateTime,Page,Resource} from '../shared/ui.jsx';
export function CampaignView({campaign,apply=false}) {
  if (!campaign) return <p className="panel">Hiện chưa có đợt tuyển được công bố.</p>;
  return <div className="campaign-content"><section className="campaign-summary panel"><p className="club-name">{campaign.club || 'Tên câu lạc bộ'}</p>
    <h2>{campaign.name || 'Đợt tuyển chưa đặt tên'}</h2><p>{campaign.description}</p>
    <dl className="dates"><div><dt>Mở đơn</dt><dd>{dateTime(campaign.opensAt)}</dd></div><div><dt>Hạn nộp</dt><dd>{dateTime(campaign.closesAt)}</dd></div></dl>
    <h3>Hướng dẫn ứng tuyển</h3><p>{campaign.instructions || 'Chưa có hướng dẫn.'}</p></section>
    <section><h2>Ban và vị trí tuyển</h2>{!campaign.departments.length && <p>Chưa có ban tuyển thành viên.</p>}
    {campaign.departments.map(d=><article className="panel" key={d.id}><h3>{d.name || 'Ban chưa đặt tên'}</h3>
      {!d.positions.length && <p>Ban chưa có vị trí tuyển.</p>}
      {d.positions.map(p=><div className="position" key={p.id}><h4>{p.name || 'Vị trí mới'}</h4><span>Chỉ tiêu · {p.quota ?? '—'}</span><p>{p.description}</p><p><strong>Yêu cầu </strong>{p.requirements}</p>
        {apply && <Link className="button primary" to={'/applicant/apply?position='+encodeURIComponent(p.id)}>Ứng tuyển</Link>}</div>)}</article>)}</section></div>;
}
export function PublicPage(){return <Page title="Đợt tuyển thành viên"><Resource path="/api/campaigns/current">{data=><CampaignView campaign={data.campaign} apply/>}</Resource></Page>;}
