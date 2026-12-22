import React from 'react';
import ReactDOM from 'react-dom/client';
import {Provider} from 'react-redux';
import {createGlobalStyle, ThemeProvider} from 'styled-components';
import PrepareStore from 'components/molecules/PrepareStore';
import {store} from 'store/rootReducer';
import Root from 'views/Root';
import {theme} from 'theme/mainTheme';

const GlobalStyle = createGlobalStyle`  
  *, *::before, *::after {
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    outline:none
  };
  
  html {
    font-size: 62.5%; 
  };
  
  body {
    margin: 0;
    padding: 0;
    font-size: 1.6rem;
    font-family: 'Oswald', sans-serif;
    input,textarea{
      font-family: 'Oswald', sans-serif;
    }
  };
`;

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

root.render(
   <React.StrictMode>
      <Provider store={store}>
         <PrepareStore>
            <ThemeProvider theme={theme}>
               <GlobalStyle />
               <Root />
            </ThemeProvider>
         </PrepareStore>
      </Provider>
   </React.StrictMode>
);
