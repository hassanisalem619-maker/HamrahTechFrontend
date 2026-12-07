import React from 'react';
import { useApp } from '../context/AppContext';

type SiteImageProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string;
};

export const SiteImage: React.FC<SiteImageProps> = ({ src, ...props }) => {
  const { resolveSiteImage } = useApp();

  return <img {...props} src={resolveSiteImage(src)} />;
};
