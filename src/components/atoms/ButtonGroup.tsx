import {isEmpty} from 'lodash-es';
import * as React from 'react';
import styled from 'styled-components';
import omitProps from 'style/styledProps';
import {SIZE_OPTIONS} from 'utils';
import Button from 'components/atoms/Button';

interface GroupBtnProps {
   active?: boolean;
   disabled: boolean;
}

const ButtonGroupWrapper = styled.div`
   display: flex;
   justify-content: space-evenly;
   align-items: center;
   width: 100%;

   &.itemPerPageContainer {
      width: 30%;
      justify-content: end;
   }
`;

const GroupBtn = styled(Button).withConfig({shouldForwardProp: omitProps('active')})<GroupBtnProps>`
   background: ${({theme, active}) => (active ? theme.green : theme.middleGray)};
   color: ${({theme}) => theme.darkGrey};
   padding: 5px 15px;
   margin: 0;

   &:disabled {
      background: ${({theme, active, disabled}) =>
         active && disabled ? theme.darkGrey : theme.middleGray};
      color: ${({theme, active, disabled}) =>
         active && disabled ? theme.lightGray : theme.darkGrey};
   }

   &.itemPerPageItem {
      margin-left: 8px;
      background: ${({theme, active}) => (active ? theme.green : 'white')};
      border-radius: 15px;
      padding: 5px 8px;
   }
`;

export interface TProps<T> {
   ariaLabel?: string;
   ariaLabelledBy?: string;
   itemPerPage?: boolean;
   value: T;
   options: T[];
   disabled: boolean;
   optionsHandler: (e: React.MouseEvent, value: T) => void;
}

/**
 * Button group component.
 *
 * @param {TProps} props
 * @returns {React.JSX.Element}
 */
const ButtonGroup: React.FunctionComponent<TProps<SIZE_OPTIONS | number>> = ({
   ariaLabel,
   ariaLabelledBy,
   itemPerPage = false,
   value,
   options,
   disabled,
   optionsHandler
}): React.JSX.Element => (
   <ButtonGroupWrapper
      className={itemPerPage ? 'itemPerPageContainer' : ''}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}>
      {!isEmpty(options)
         ? options.map((option): React.JSX.Element => (
              <GroupBtn
                 className={itemPerPage ? 'itemPerPageItem' : ''}
                 key={option}
                 active={value === option}
                 onClick={(e) => optionsHandler(e, option)}
                 disabled={disabled}>
                 {option}
              </GroupBtn>
           ))
         : null}
   </ButtonGroupWrapper>
);

export default ButtonGroup;
