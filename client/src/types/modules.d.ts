declare module 'react-confetti' {
  import React from 'react';
  
  export interface ConfettiProps {
    width: number;
    height: number;
    numberOfPieces?: number;
    recycle?: boolean;
    [key: string]: any;
  }
  
  export default class Confetti extends React.Component<ConfettiProps> {}
}
