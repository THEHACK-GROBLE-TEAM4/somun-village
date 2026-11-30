// 첫 화면 (한국어). 영어·일본어는 app/en, app/ja
import { LandingRoute, landingMetadata } from "./_components/LandingRoute";

export const metadata = landingMetadata("ko");

/**
 * 언어 바꾸기로 고른 언어(쿠키 lang)나, 없으면 브라우저 언어가 영어·일본어면 그 언어 첫 화면으로 보낸다.
 * 그리기 전에 바로 실행돼서 한국어 화면이 잠깐 보이지 않는다
 */
const REDIRECT_SCRIPT = `(function(){try{
var m=document.cookie.match(/(?:^|; )lang=(ko|en|ja)/);var t=m&&m[1];
if(!t){var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];
for(var i=0;i<ls.length;i++){var b=String(ls[i]).toLowerCase().split("-")[0];if(b==="ko"||b==="en"||b==="ja"){t=b;break;}}}
if(t==="en"||t==="ja")location.replace("/"+t+location.search+location.hash);
}catch(e){}})();`;

export default function HomePage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: REDIRECT_SCRIPT }} />
      <LandingRoute locale="ko" />
    </>
  );
}
