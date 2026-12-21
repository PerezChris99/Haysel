import i18n from "i18next";
import {initReactI18next} from "react-i18next";

const resources={
  en:{translation:{
    market:"Market",farm:"Farm",haul:"Haul",
    runDemo:"Run the Haysel deal",privacy:"Privacy",terms:"Terms",
    cookies:"Cookies",contact:"Contact"
  }}
};

i18n.use(initReactI18next).init({
  resources,
  lng:"en",
  fallbackLng:false,
  returnEmptyString:false,
  interpolation:{escapeValue:false},
  react:{useSuspense:false}
});

export default i18n;
