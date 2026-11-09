/** Resolve display labels through stable position IDs without rewriting applications. */
export function withCampaignPositions(applications,campaign){
  const positions=new Map((campaign?.positions||[]).map(position=>[position.id,position]));
  return applications.map(application=>{
    const position=positions.get(application.positionId);
    return position?{...application,role:position.name,department:position.department}:{...application};
  });
}
