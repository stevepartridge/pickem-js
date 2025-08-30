
export const linkFromInvite = (invite) => {
  return `${window.location.origin}/groups/${invite?.group_id}/join?code=${invite.code}`;
};