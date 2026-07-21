// import { useEffect, useState } from 'react';
// import { Box } from '@mui/material';

// const GlobalWheelBackground = () => {
//   const [visible, setVisible] = useState(false);

//   useEffect(() => {
//     // Small timeout ensures execution occurs post-mount
//     const timer = window.setTimeout(() => setVisible(true), 100);
//     return () => window.clearTimeout(timer);
//   }, []);

//   return (
//     <Box
//       aria-hidden
//       sx={{
//         position: 'absolute',
//         right: -35, // Direct match with AI-HUB original layout metrics
//         bottom: 0,
//         width: '100%',
//         height: '100%',
//         pointerEvents: 'none', // Prevents mouse blocking or selection issues
//         userSelect: 'none',
//         zIndex: 1, // Lifted to 1 to break through background sheets but stay behind UI text/cards
//         overflow: 'hidden',
//         background: 'transparent',
//       }}
//     >
//       <Box
//         className="wheel-container"
//         sx={{
//           position: 'absolute',
//           bottom: 0,
//           right: 0,
//           // Desktop Sizing (Matches AI-HUB 70vh standard)
//           width: '70vh',
//           height: '70vh',
//           // Entry slide transition
//           transform: visible 
//             ? 'scale(1) translate(20%, 18.95%)' 
//             : 'scale(0.94) translate(20%, 18.95%)',
//           opacity: visible ? 1 : 0,
//           transition: 'opacity 420ms ease, transform 420ms ease',
//           background: 'transparent',
//           overflow: 'visible',
//           pointerEvents: 'none',
          
//           // Mobile Breakpoint Dimensions (Matches max-width: 768px styles)
//           '@media (max-width: 768px)': {
//             width: '48vh',
//             height: '48vh',
//             transform: visible 
//               ? 'scale(1) translate(20%, 15.5%)' 
//               : 'scale(0.94) translate(20%, 15.5%)',
//           }
//         }}
//       >
//         {/* Outer Rotating Wheel */}
//         <Box
//           component="img"
//           src="/wheel/VVIT.png"
//           alt=""
//           sx={{
//             position: 'absolute',
//             top: 0,
//             left: 0,
//             width: '100%',
//             height: '100%',
//             objectFit: 'contain',
//             opacity: 0.2, // Clean background blend
//             animation: 'hirehubWheelSpin 60s linear infinite', // Match 60s velocity
//             filter: 'drop-shadow(0 10px 20px rgba(13, 36, 82, 0.16))',
//             background: 'transparent',
//             pointerEvents: 'none',
//             '@media (prefers-reduced-motion: reduce)': {
//               animation: 'none'
//             }
//           }}
//         />

//         {/* Static Center Core */}
//         <Box
//           component="img"
//           src="/wheel/wheel_center.png"
//           alt=""
//           sx={{
//             position: 'absolute',
//             top: '50%',
//             left: '49.7%',
//             transform: 'translate(-50%, -50%)',
//             width: '34.21%', // Exact scale matching 34.21%
//             height: 'auto',
//             zIndex: 2,
//             opacity: 0.2,
//             objectFit: 'contain',
//             filter: 'drop-shadow(0 2px 6px rgba(13, 36, 82, 0.14))',
//             background: 'transparent',
//             pointerEvents: 'none',
//           }}
//         />
//       </Box>
//     </Box>
//   );
// };

// export default GlobalWheelBackground;
import { useEffect, useState } from 'react';
import { Box } from '@mui/material';

const GlobalWheelBackground = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 100);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute', // Swapped to absolute to respect the 0.75 zoom layer calculation
        right: -35,
        bottom: 0,
        width: '100%',
        height: '100%', // Fills the absolute parent canvas height perfectly
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 1, // Lifted so it sits securely right behind your UI panels and text cards
        overflow: 'hidden',
        background: 'transparent',
      }}
    >
      <Box
        className="wheel-container"
        sx={{
          position: 'fixed', // Anchors the nested wheel container directly to the viewport window
          bottom: 0,
          right: 0,
          width: '70vh',
          height: '70vh',
          transform: visible 
            ? 'scale(1) translate(20%, 18.95%)' 
            : 'scale(0.94) translate(20%, 18.95%)',
          opacity: visible ? 1 : 0,
          transition: 'opacity 420ms ease, transform 420ms ease',
          background: 'transparent',
          overflow: 'visible',
          pointerEvents: 'none',
          
          '@media (max-width: 768px)': {
            width: '48vh',
            height: '48vh',
            transform: visible 
              ? 'scale(1) translate(20%, 15.5%)' 
              : 'scale(0.94) translate(20%, 15.5%)',
          }
        }}
      >
        {/* Outer Rotating Wheel */}
        <Box
          component="img"
          src="/wheel/VVIT.png"
          alt=""
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            opacity: 0.2,
            animation: 'hirehubWheelSpin 60s linear infinite',
            filter: 'drop-shadow(0 10px 20px rgba(13, 36, 82, 0.16))',
            background: 'transparent',
            pointerEvents: 'none',
            '@media (prefers-reduced-motion: reduce)': {
              animation: 'none'
            }
          }}
        />

        {/* Static Center Core */}
        <Box
          component="img"
          src="/wheel/wheel_center.png"
          alt=""
          sx={{
            position: 'absolute',
            top: '50%',
            left: '49.7%',
            transform: 'translate(-50%, -50%)',
            width: '34.21%',
            height: 'auto',
            zIndex: 2,
            opacity: 0.2,
            objectFit: 'contain',
            filter: 'drop-shadow(0 2px 6px rgba(13, 36, 82, 0.14))',
            background: 'transparent',
            pointerEvents: 'none',
          }}
        />
      </Box>
    </Box>
  );
};

export default GlobalWheelBackground;