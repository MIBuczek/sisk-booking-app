const REQUIRED_MESSAGE = 'Pole nie może być puste';

const requiredRules = () => ({required: {value: true, message: REQUIRED_MESSAGE}});

const lengthRules = (min: number, max: number) => ({
   required: {value: true, message: REQUIRED_MESSAGE},
   minLength: {value: min, message: `Minimalna ilość znaków to ${min}`},
   maxLength: {value: max, message: `Maksymalna ilość znaków to ${max}`}
});

export {lengthRules, requiredRules, REQUIRED_MESSAGE};
