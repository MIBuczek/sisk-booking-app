import 'styled-components';
import {theme} from 'theme/mainTheme';

type AppTheme = typeof theme;

declare module 'styled-components' {
   export interface DefaultTheme extends AppTheme {}
}
