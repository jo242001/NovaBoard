import { Avatar, Tooltip } from '@mui/material';
import { getAvatarColor, getInitials } from '@/utils/user';

interface UserAvatarProps {
  name: string;
  /** Stable value used to pick the avatar color (defaults to the name). */
  seed?: string;
  size?: number;
  tooltip?: boolean;
}

export const UserAvatar = ({ name, seed, size = 24, tooltip = false }: UserAvatarProps) => {
  const avatar = (
    <Avatar
      alt={name}
      sx={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.42),
        fontWeight: 600,
        color: '#fff',
        bgcolor: getAvatarColor(seed ?? name),
      }}
    >
      {getInitials(name)}
    </Avatar>
  );

  return tooltip ? <Tooltip title={name}>{avatar}</Tooltip> : avatar;
};
