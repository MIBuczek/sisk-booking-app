import Button from 'components/atoms/Button';
import ErrorMsg from 'components/atoms/ErrorMsg';
import ErrorMsgServer from 'components/atoms/ErrorMsgServer';
import Header from 'components/atoms/Header';
import Label from 'components/atoms/Label';
import Paragraph from 'components/atoms/Paragraph';
import SelectInputField, {customStyles} from 'components/atoms/SelectInputField';
import TextAreaField from 'components/atoms/TextAreaField';
import TextInputField from 'components/atoms/TextInputField';
import ConfirmAction from 'components/molecules/ConfirmAction';
import ModalInfo from 'components/molecules/modals/ModalInfo';
import {
   IAdminState,
   IBuilding,
   IEmployeeMessage,
   IEmployeeMessageForm,
   IReduxState,
   TSelect
} from 'models';
import * as React from 'react';
import {Controller, SubmitHandler, useForm} from 'react-hook-form';
import {useDispatch, useSelector} from 'react-redux';
import {openModal} from 'store';
import {fadeIn} from 'style/animation';
import styled from 'styled-components';
import {
   generateAllBuilding,
   INITIAL_ALL_BUILDINGS,
   INITIAL_EMPLOYEE_MESSAGE,
   MODAL_TYPES,
   sendEmailNotification,
   USER_MIB_ID,
   USER_MIB_SERVICE_ID,
   USER_MIB_TEMPLATE_EMPLOYEE_ID
} from 'utils';
import Modal from 'components/organisms/Modal';

const BuildingWrapper = styled.article`
   width: 60%;
   min-height: 100%;
   height: auto;
   display: flex;
   flex-wrap: wrap;
   align-items: flex-start;
   padding: 30px 0;
   z-index: 0;
   @media (max-width: 1400px) {
      width: 95%;
      justify-content: center;
   }
`;

const BuildingHeader = styled(Header)`
   width: 100%;
   height: fit-content;
   margin: 20px 0 40px 0;
   @media (max-width: 1400px) {
      width: 80%;
   }
   @media (max-width: 890px) {
      width: 90%;
   }
`;

const BuildingSubHeader = styled(Header)`
   font-size: 18px;
   width: 85%;
   margin: 0 0 25px;
`;

const InnerContent = styled.div`
   display: flex;
   flex-direction: column;
   width: 45%;
   height: 80%;
   padding: 20px 0 40px 40px;

   &:first-of-type {
      width: 35%;
      border-right: ${({theme}) => `1px solid ${theme.green}`};
      @media (max-width: 890px) {
         width: 90%;
         border-right-color: transparent;
         height: auto;
      }
      padding: 20px 0 40px 0;
   }

   @media (max-width: 890px) {
      width: 90%;
      padding: 20px 0 40px 20px;
   }
`;

const DetailsParagraph = styled(Paragraph)`
   font-size: 16px;
   animation: ${fadeIn} 0.5s linear;
   color: ${({theme}) => theme.green};
   padding: 10px 0;
`;

const DetailsSpan = styled.span`
   font-weight: 400;
   margin: 0 0 0.5rem 0.5rem;
   font-size: 14px;
`;

const EmployeeTextArea = styled(TextAreaField)`
   width: 100%;
`;

const ButtonPanel = styled.div`
   display: flex;
   align-items: center;
   justify-content: flex-end;
   width: 100%;
   margin: 3rem 0;

   button {
      margin: 0 0 0 0.8rem;
   }
`;

interface IProps {
   mainState: IAdminState;
}

/**
 * Building tab component.
 * Contains information about added buildings and assigned employee.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const Building: React.FunctionComponent<IProps> = ({mainState}) => {
   const [message, setMessage] = React.useState<IEmployeeMessage | undefined>();
   const [displayConfirmation, setDisplayConfirmation] = React.useState(false);

   const {city, building} = mainState;

   const dispatch = useDispatch();
   const {isOpen, type} = useSelector((state: IReduxState) => state.modal);
   const {buildings, errorMessage} = useSelector((state: IReduxState) => state.buildingStore);

   const {
      control,
      handleSubmit,
      formState: {errors},
      reset
   } = useForm<IEmployeeMessageForm>();

   /**
    * Function to get all building employees.
    * @param selectedBuilding
    * @returns {Array<TSelect>}
    */
   const getEmployeesOptions = (selectedBuilding: IBuilding | undefined): TSelect[] => {
      if (!selectedBuilding) return [];
      return selectedBuilding.employees.map((e): TSelect => ({value: e, label: e}));
   };

   /**
    * Building picked in the navigation panel.
    */
   const currentCity = React.useMemo((): IBuilding | undefined => {
      const allBuildings = generateAllBuilding(buildings) || INITIAL_ALL_BUILDINGS;
      return allBuildings[city.value]?.find(
         (b: IBuilding): boolean => b.property === building.value
      );
   }, [buildings, city.value, building.value]);

   /**
    * Function to submit actual form values into form employee message state.
    * It will be dispatched to database it user confirm action.
    * @param cred
    */
   const onSubmit: SubmitHandler<IEmployeeMessageForm> = (cred): void => {
      setMessage({...cred, person: cred.person.value});
      setDisplayConfirmation(true);
   };

   /**
    * Function to confirm dispatch action. If so then sent notification to pointed email address.
    */
   const confirmSubmit = async (): Promise<void> => {
      const resp = await sendEmailNotification(
         USER_MIB_SERVICE_ID,
         USER_MIB_TEMPLATE_EMPLOYEE_ID,
         message,
         USER_MIB_ID
      );
      if (resp === 200) {
         dispatch(openModal(MODAL_TYPES.SUCCESS, 'Wiadomość została wysłana pomyślnie'));
      } else {
         // dispatch(
         //   openModal(MODAL_TYPES.ERROR, 'Problem z serverem. Nie udało sie wysłać Twojej wiadomości')
         // );
      }
      initialState();
   };

   /**
    * Function to restore initial status.
    */
   const initialState = (): void => {
      setMessage(undefined);
      setDisplayConfirmation(false);
      reset({...INITIAL_EMPLOYEE_MESSAGE});
   };

   /**
    * Point the employee message form at the address of the picked building.
    */
   React.useEffect(() => {
      reset({...INITIAL_EMPLOYEE_MESSAGE, email: currentCity?.email || ''});
   }, [currentCity, reset]);

   if (!currentCity) {
      return null;
   }

   return (
      <BuildingWrapper>
         <BuildingHeader>Obiekty sportowe</BuildingHeader>
         {errorMessage && <ErrorMsgServer innerText={errorMessage} />}
         <InnerContent>
            <BuildingSubHeader>Dane o obiekcie</BuildingSubHeader>
            <DetailsParagraph bold>Miejscowość :</DetailsParagraph>
            <DetailsSpan>{city.label}</DetailsSpan>
            <DetailsParagraph bold>Nazwa obiektu :</DetailsParagraph>
            <DetailsSpan>{currentCity.name}</DetailsSpan>
            <DetailsParagraph bold>Telefon Kontaktowy :</DetailsParagraph>
            <DetailsSpan>{currentCity.phone}</DetailsSpan>
            <DetailsParagraph bold>E-mail :</DetailsParagraph>
            <DetailsSpan>{currentCity.email}</DetailsSpan>
            <DetailsParagraph bold>Pracownicy :</DetailsParagraph>
            {currentCity.employees.map((e, i) => (
               <DetailsSpan key={e}>{`${i + 1}. ${e}`}</DetailsSpan>
            ))}
         </InnerContent>
         <InnerContent>
            <BuildingSubHeader>Wyślij wiadomość pracownikowi</BuildingSubHeader>
            <Label htmlFor="building-person">Imię i nazwisko</Label>
            <Controller
               name="person"
               defaultValue={{label: '', value: ''}}
               control={control}
               rules={{required: true}}
               render={({field: {onChange, onBlur, value}}) => (
                  <SelectInputField
                     inputId="building-person"
                     options={getEmployeesOptions(currentCity)}
                     styles={customStyles(!!errors.person)}
                     placeholder="Wybierz"
                     onChange={onChange}
                     onBlur={onBlur}
                     value={value}
                     isDisabled={displayConfirmation}
                     defaultValue={building}
                     blurInputOnSelect
                  />
               )}
            />
            {errors.person && <ErrorMsg innerText="Pole nie może być puste" />}
            <Label htmlFor="building-email">E-mail</Label>
            <Controller
               name="email"
               defaultValue={currentCity.email || ''}
               control={control}
               rules={{required: true}}
               render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                     id="building-email"
                     onBlur={onBlur}
                     value={value}
                     onChange={onChange}
                     invalid={!!errors.email}
                     className="input"
                     placeholder="Wpisz"
                     disabled={displayConfirmation}
                  />
               )}
            />
            {errors.email && <ErrorMsg innerText="Pole nie może być puste" />}
            <Label htmlFor="building-message">Wiadomość</Label>
            <Controller
               name="message"
               defaultValue={''}
               control={control}
               rules={{required: true}}
               render={({field: {onChange, onBlur, value}}) => (
                  <EmployeeTextArea
                     id="building-message"
                     onBlur={onBlur}
                     value={value}
                     onChange={onChange}
                     invalid={!!errors.message}
                     className="input"
                     placeholder="Wiadomość"
                     readOnly={displayConfirmation}
                     style={{marginBottom: displayConfirmation ? '20px' : '0px'}}
                  />
               )}
            />
            {errors.message && <ErrorMsg innerText="Pole nie może być puste" />}
            {displayConfirmation ? (
               <ConfirmAction
                  message="Czy napewno chcesz wysłać wiadomość"
                  callback={confirmSubmit}
                  cancelCallback={() => setDisplayConfirmation(false)}
               />
            ) : (
               <ButtonPanel>
                  <Button secondary onClick={initialState}>
                     Wyczyść
                  </Button>
                  <Button onClick={handleSubmit(onSubmit)}>Wyślij</Button>
               </ButtonPanel>
            )}
         </InnerContent>
         {isOpen && (
            <Modal>
               {type === MODAL_TYPES.SUCCESS && <ModalInfo header="Wiadomość do Pracowników" />}
               {type === MODAL_TYPES.ERROR && <ModalInfo header="Wiadomość do Pracowników" />}
            </Modal>
         )}
      </BuildingWrapper>
   );
};

export default Building;
