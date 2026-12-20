import * as React from 'react';
import styled, {keyframes} from 'styled-components';
import {theme as mainTheme} from 'theme/mainTheme';

const pulse = keyframes`
   0%,
   80%,
   100% {
      transform: scale(0);
   }
   40% {
      transform: scale(1);
   }
`;

const LoadingWrapper = styled.div`
   position: fixed;
   top: 0;
   left: 0;
   width: 100vw;
   height: 100vh;
   background: rgba(250, 250, 250, 0.8);
   display: flex;
   flex-direction: column;
   align-items: center;
   justify-content: center;
   z-index: 100;
`;

const DotsWrapper = styled.div`
   display: flex;
   align-items: center;
   justify-content: center;
`;

const LoaderDot = styled.div`
   width: 1.4rem;
   height: 1.4rem;
   margin: 0 0.35rem;
   border-radius: 50%;
   background-color: ${({theme}) => theme?.green ?? mainTheme.green};
   animation: ${pulse} 1s infinite ease-in-out both;

   &:nth-child(1) {
      animation-delay: -0.32s;
   }

   &:nth-child(2) {
      animation-delay: -0.16s;
   }
`;

/**
 * Three dot pulse indicator used while data is loading.
 *
 * @returns {React.JSX.Element}
 */
export const LoaderDots = (): React.JSX.Element => (
   <DotsWrapper role="status" aria-label="Ładowanie">
      <LoaderDot />
      <LoaderDot />
      <LoaderDot />
   </DotsWrapper>
);

/**
 * Loader component with loader dots.
 *
 * @returns {React.JSX.Element}
 */
const Loading = (): React.JSX.Element => (
   <LoadingWrapper>
      <LoaderDots />
   </LoadingWrapper>
);

export default Loading;
