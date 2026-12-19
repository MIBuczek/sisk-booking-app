import * as React from 'react';
import type {EventDisplayInfo} from '@fullcalendar/react';
import styled from 'styled-components';

const EventWrapper = styled.div`
   width: 100%;
   height: 100%;
   display: inherit;
   justify-content: inherit;
   align-items: inherit;
`;

/**
 * Full calender event input element.
 *
 * @param {EventDisplayInfo} eventContent
 * @returns {React.JSX.Element}
 */
const RenderEventContent = (eventContent: EventDisplayInfo): React.JSX.Element => (
   <EventWrapper style={{background: eventContent.color}}>
      <p>{eventContent.event.title}</p>
      <p>{eventContent.event.extendedProps.bookedTime}</p>
      <p>{eventContent.event.extendedProps.bookedSize}</p>
   </EventWrapper>
);

export default RenderEventContent;
