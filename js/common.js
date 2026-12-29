// 「戻る」で戻った時は、見ていた場所のまま(ブラウザに任せる)。
// 「/company#message」のように行き先が付いたリンクで来た時だけ、その場所を出す
window.addEventListener('pageshow', function(ev) {
  var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (ev.persisted || (n && n.type !== 'navigate')) return;
  var e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (e) e.scrollIntoView({ behavior: 'instant', block: 'start' });
});

document.addEventListener("DOMContentLoaded", function() {
  
  // --- SEO・SNS共有用メタタグの動的追加 ---
  const head = document.querySelector('head');
  
  // OGPは各ページのHTMLに直接書いてある

  // ==========================================================================
  // 0. 構造化データ（JSON-LD）の追加：全ページ共通
  //    検索結果でのサイトリンク表示や、地域名・車種などのローカル検索対策のため、
  //    見た目には影響しない形でGoogleに会社情報を伝えます。
  // ==========================================================================
  const ldOrganization = document.createElement('script');
  ldOrganization.type = 'application/ld+json';
  ldOrganization.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "有限会社晃和運輸",
    "alternateName": "KOWA LOGISTICS",
    "url": "https://kowa-yokohama.com/",
    "image": "https://kowa-yokohama.com/images/TOP.jpg",
    "telephone": "+81-45-954-3111",
    "faxNumber": "+81-45-954-3112",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "下川井町2098-1",
      "addressLocality": "横浜市旭区",
      "addressRegion": "神奈川県",
      "postalCode": "241-0806",
      "addressCountry": "JP"
    },
    "areaServed": ["横浜市旭区", "横浜市", "神奈川県", "首都圏"],
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "08:30",
      "closes": "19:00"
    }
  });
  head.appendChild(ldOrganization);

  // パンくずリスト（画面上の.breadcrumbsをそのままJSON-LD化。表示テキストの二重管理を避けるため自動生成）
  const breadcrumbEl = document.querySelector('.breadcrumbs');
  if (breadcrumbEl) {
    const itemListElement = [];
    let position = 0;
    breadcrumbEl.querySelectorAll('a').forEach((a) => {
      position += 1;
      itemListElement.push({
        "@type": "ListItem",
        "position": position,
        "name": a.textContent.trim(),
        "item": new URL(a.getAttribute('href'), window.location.origin).href
      });
    });
    const currentLabel = breadcrumbEl.textContent.split('>').pop().trim();
    if (currentLabel) {
      itemListElement.push({
        "@type": "ListItem",
        "position": position + 1,
        "name": currentLabel,
        "item": window.location.href
      });
    }
    const ldBreadcrumb = document.createElement('script');
    ldBreadcrumb.type = 'application/ld+json';
    ldBreadcrumb.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": itemListElement
    });
    head.appendChild(ldBreadcrumb);
  }

  // ==========================================================================
  // 1. 共通ヘッダーHTMLの定義 と 挿入
  // ==========================================================================
  const headerHTML = `
  <header class="site-header" id="header">
    <div class="header-inner">
      <a href="/" class="brand"><svg class="brand-logo" viewBox="0 0 989 197" role="img" aria-label="KOWA"><path fill-rule="evenodd" d="M498.3 7.7L498.6 8.7L503.8 13.6L505.3 15.6L507.3 19.0L508.3 21.6L509.0 24.2L509.4 26.8L509.6 30.0L509.6 38.8L511.1 108.7L511.9 121.7L516.1 159.4L518.4 169.6L519.8 176.9L520.5 179.3L521.4 181.8L523.0 185.4L523.9 187.0L524.9 188.3L526.2 189.6L528.3 191.3L529.9 192.0L535.2 193.6L538.0 194.4L540.9 194.8L552.5 194.8L554.9 194.6L557.0 194.2L560.1 193.1L562.9 191.8L565.6 189.9L569.0 187.1L570.4 185.6L573.4 181.9L589.2 155.8L590.3 153.7L591.7 149.6L593.0 146.7L596.7 139.8L605.9 122.0L609.9 113.2L611.2 110.7L612.8 108.7L614.7 107.0L618.5 105.3L623.0 106.4L625.8 108.9L627.2 112.0L627.9 114.9L628.6 128.5L629.1 132.8L635.0 173.2L636.1 179.3L636.9 182.2L637.8 184.7L640.1 188.6L642.6 190.9L644.2 191.9L646.1 192.6L650.8 193.9L653.8 194.4L657.3 194.8L661.8 194.9L667.0 194.7L672.9 194.1L678.7 192.4L681.0 191.6L682.6 190.9L684.6 189.6L686.9 187.8L689.2 185.7L691.1 183.8L694.9 179.3L699.3 173.1L705.8 162.5L784.0 22.1L786.8 18.1L790.2 14.8L794.0 12.0L799.7 8.5L801.0 7.5L802.0 6.3L802.4 5.2L802.1 4.4L800.7 3.7L797.9 3.2L743.2 3.1L740.7 3.3L739.2 3.5L736.8 4.6L736.1 5.3L735.5 6.1L735.4 6.9L735.5 7.5L736.3 8.7L737.1 9.5L742.9 14.0L745.0 15.8L747.3 18.7L749.0 22.1L749.9 25.8L750.1 29.6L749.5 33.6L748.3 38.2L747.1 41.6L745.5 45.1L721.3 93.2L717.1 102.2L701.0 129.9L697.5 136.4L696.2 138.3L694.8 139.7L691.8 141.5L691.4 141.7L688.5 141.7L686.0 141.2L683.3 139.6L681.8 137.7L680.3 135.2L679.1 131.8L678.1 127.3L674.9 108.2L674.1 98.0L674.0 93.1L674.0 40.3L674.1 33.8L674.5 29.2L675.2 25.3L676.8 21.4L678.9 18.0L680.8 15.7L683.3 13.6L686.1 11.6L691.8 8.1L693.0 6.9L693.7 5.6L693.6 5.2L693.1 4.6L691.2 3.6L689.3 3.3L686.8 3.1L619.9 3.1L616.2 3.5L615.0 3.7L612.7 4.7L611.3 6.0L610.8 7.0L610.8 7.5L611.0 8.3L612.3 10.0L616.0 13.7L618.4 17.0L620.6 22.1L621.3 25.1L621.8 27.8L621.9 31.7L621.7 36.1L620.0 53.1L619.1 59.5L618.1 64.5L614.9 77.5L612.6 85.4L610.9 90.0L603.9 107.3L601.1 114.8L595.3 125.9L591.8 133.0L590.0 135.5L588.2 137.4L585.5 139.0L582.5 139.5L578.8 138.7L575.9 136.2L574.2 132.5L573.7 129.3L573.5 120.8L572.9 112.0L570.9 98.0L570.3 90.5L567.5 45.9L567.4 41.9L567.5 37.9L568.2 32.8L569.0 28.3L569.9 25.2L571.4 21.8L573.8 18.5L576.6 15.7L579.1 13.8L586.1 9.3L586.9 8.6L587.9 7.1L587.9 6.5L587.5 5.6L586.0 4.5L584.9 4.1L582.1 3.4L580.6 3.2L510.4 3.1L506.9 3.4L504.2 3.8L502.3 4.4L501.1 5.0L499.2 6.4L498.5 7.3ZM0.0 6.2L2.3 7.1L4.2 7.6L40.7 14.4L44.0 15.2L49.0 16.8L51.2 17.9L53.0 19.2L54.5 20.5L56.0 22.6L57.2 24.9L57.9 27.4L58.1 29.9L58.1 32.6L57.7 35.6L55.8 46.6L43.7 98.0L41.1 107.8L40.1 112.9L39.2 120.4L38.6 123.8L36.0 133.5L31.6 151.6L30.1 158.8L29.3 161.6L26.4 170.7L25.3 173.3L23.6 176.1L20.9 179.6L18.2 182.1L15.5 184.3L9.7 188.2L7.4 190.2L6.8 191.0L6.8 191.5L6.8 191.9L7.5 192.6L8.6 193.2L11.2 194.3L14.5 194.7L91.8 194.7L94.0 194.5L95.5 194.0L98.6 192.8L100.4 191.9L101.9 190.3L102.3 189.3L101.4 187.9L100.4 186.9L96.7 183.9L94.7 182.0L92.8 179.7L91.2 176.5L90.4 172.8L90.3 168.9L90.7 163.7L91.5 158.6L93.7 149.9L100.1 121.5L100.8 119.0L102.1 116.1L103.6 113.9L105.0 112.1L107.0 110.3L109.7 108.7L112.8 107.6L119.9 105.8L122.9 105.5L125.9 105.9L128.5 107.1L130.7 108.8L132.7 110.9L134.1 112.9L143.2 126.7L147.0 133.0L155.2 147.4L159.8 157.0L160.7 159.4L161.6 162.2L162.6 166.6L163.2 170.0L163.0 173.7L162.3 176.9L160.6 180.3L158.6 183.0L156.1 184.9L151.2 188.2L150.1 189.2L149.4 190.2L149.4 190.6L149.6 191.3L150.6 192.4L151.7 193.3L153.4 194.1L155.2 194.6L158.2 194.8L182.2 194.7L250.6 194.8L254.8 194.7L257.5 194.3L260.0 193.2L261.2 192.5L262.1 191.8L261.6 191.2L260.4 190.4L256.7 188.5L251.1 185.9L247.5 183.7L244.6 181.5L241.9 178.9L239.6 176.3L237.5 173.4L234.1 167.5L221.0 141.3L210.4 123.3L206.6 115.2L186.9 85.3L185.9 83.5L185.0 81.3L184.5 79.3L184.5 76.7L185.0 74.6L186.3 71.8L189.3 69.1L250.1 23.7L253.8 21.2L258.1 18.8L260.7 17.5L266.8 14.9L270.0 12.8L273.0 9.9L273.8 8.9L274.4 7.8L274.4 6.7L273.5 5.4L272.5 4.6L270.6 3.7L269.5 3.4L267.6 3.2L262.4 3.1L194.3 3.2L189.7 3.6L188.3 4.0L186.0 5.2L184.7 6.3L186.2 6.9L188.4 7.5L195.2 8.4L199.5 9.4L205.9 11.2L210.3 13.2L212.5 15.0L214.1 17.0L215.2 18.9L216.0 22.1L215.7 25.3L214.9 27.8L213.7 30.0L212.5 31.8L210.3 34.5L207.5 37.4L200.9 43.3L193.6 48.2L179.7 58.3L164.2 68.1L156.2 73.5L152.8 75.4L124.9 89.8L121.4 91.4L117.8 92.0L115.3 91.7L112.5 90.4L110.2 87.7L108.9 84.2L109.1 80.5L120.0 33.2L121.5 27.9L122.6 24.9L125.4 19.6L127.1 17.3L129.1 15.3L131.4 13.4L138.1 8.7L139.4 7.7L140.1 6.7L140.3 6.1L139.0 4.7L137.4 4.1L134.7 3.5L131.3 3.2L126.5 3.1L8.1 3.2L6.1 3.4L3.2 3.9L1.9 4.6ZM711.8 191.7L712.2 192.4L714.3 193.9L717.3 194.6L720.3 194.8L794.9 194.7L798.2 194.4L800.7 193.6L797.5 192.6L790.0 191.0L776.5 187.5L772.4 186.1L768.9 184.3L766.4 182.4L764.4 180.2L762.6 177.4L761.7 174.6L761.4 171.3L761.7 168.1L763.4 162.6L765.2 158.7L769.2 152.0L776.8 138.1L778.2 135.8L780.1 133.6L781.7 132.1L783.8 130.6L788.0 129.2L791.9 128.9L855.4 128.8L858.5 129.0L861.6 129.5L864.7 131.1L867.0 133.0L869.2 136.0L870.1 138.8L870.3 140.9L873.5 167.0L873.8 171.2L873.5 174.9L872.5 177.4L871.5 179.6L869.9 181.6L868.2 183.3L865.4 185.3L859.9 188.3L858.5 189.5L857.8 190.7L857.8 192.0L858.3 192.7L859.8 193.6L861.6 194.3L862.8 194.5L866.9 194.7L983.9 194.7L987.1 194.3L989.4 193.6L984.6 192.1L974.4 190.1L962.4 186.7L959.0 185.5L952.7 182.5L948.4 179.9L943.8 176.1L941.9 174.0L940.3 171.7L937.8 166.7L936.5 162.8L935.6 159.3L934.8 154.3L933.5 143.2L932.7 139.0L916.3 68.2L914.4 61.4L906.5 34.6L905.4 31.0L904.2 28.0L900.0 18.5L896.6 11.8L895.2 9.7L892.4 6.2L889.6 3.9L884.7 1.6L882.6 0.8L880.8 0.5L878.3 0.2L875.1 0.1L870.9 0.1L865.2 0.4L863.2 0.7L859.1 1.7L851.5 4.4L844.0 8.4L839.0 12.0L836.1 14.2L833.3 16.7L829.2 20.8L811.7 45.5L810.0 48.2L771.3 114.1L766.6 124.2L751.1 151.2L746.6 159.3L740.0 169.4L736.1 174.5L730.9 179.5L728.3 181.3L725.5 183.0L721.2 185.4L715.9 187.9L714.0 189.0L712.3 190.6ZM841.1 39.8L843.7 39.4L846.8 39.9L848.7 41.2L850.1 42.3L851.5 44.0L852.5 46.1L853.1 48.2L854.6 55.2L861.2 81.6L863.2 94.2L865.6 103.3L865.9 106.6L865.5 109.8L864.7 111.9L863.6 113.8L861.3 116.2L858.4 117.5L855.2 118.1L812.3 118.1L804.1 118.3L802.0 117.8L800.0 116.9L797.1 114.6L795.7 111.2L795.4 108.7L795.7 106.5L796.5 104.0L797.9 101.5L802.5 95.1L814.6 77.2L816.0 75.0L818.4 69.9L831.6 50.1L835.2 44.4L836.7 42.4L838.8 40.8ZM307.2 107.4L307.6 102.6L308.6 94.3L310.4 86.1L312.7 78.1L315.7 70.2L317.5 66.3L321.3 59.0L325.7 52.1L330.5 45.7L335.8 39.8L341.4 34.6L344.4 32.2L350.4 28.1L356.7 24.8L359.9 23.4L363.1 22.2L366.4 21.2L369.7 20.5L372.9 19.9L376.1 19.6L379.2 19.5L382.4 19.6L385.5 19.9L388.6 20.5L391.7 21.2L394.8 22.2L397.7 23.4L400.4 24.7L403.1 26.3L405.8 28.1L408.3 30.0L410.9 32.3L413.2 34.6L415.4 37.2L417.5 39.8L421.2 45.6L422.8 48.7L425.7 55.4L428.0 62.6L429.6 70.1L430.6 78.1L430.9 86.1L430.7 90.2L430.0 98.5L429.4 102.7L428.0 109.4L428.2 110.2L428.5 110.7L429.4 111.4L430.4 111.5L433.0 110.6L437.0 109.0L441.0 107.2L447.0 104.1L463.0 95.3L468.0 92.9L472.0 91.1L477.0 89.2L481.0 88.0L485.0 87.2L489.9 86.6L490.8 86.2L491.3 85.5L491.6 84.8L491.6 80.9L491.3 76.7L490.8 72.1L490.1 67.9L489.2 63.6L487.9 59.3L486.4 55.1L484.6 50.9L482.6 47.1L480.4 43.3L477.7 39.5L475.1 36.2L472.2 32.9L469.0 29.6L465.8 26.8L462.4 24.1L458.8 21.5L455.2 19.2L447.7 15.0L440.1 11.4L432.5 8.5L424.8 6.0L417.2 4.0L406.1 1.8L398.7 0.7L388.0 -0.1L380.8 -0.3L370.5 0.1L363.6 0.8L353.4 2.3L343.5 4.4L333.7 7.0L324.0 10.3L317.5 12.9L308.1 17.3L301.7 20.7L292.4 26.4L286.3 30.7L280.3 35.5L274.5 40.8L269.0 46.5L263.9 52.6L259.1 59.3L254.9 66.4L251.2 73.9L248.1 81.7L245.5 90.1L243.7 98.4L243.1 102.8L242.6 107.1L242.4 111.7L242.4 116.1L242.7 120.5L243.1 124.7L243.9 129.1L244.9 133.6L246.1 137.7L247.6 141.9L249.4 146.1L251.4 149.9L253.6 153.7L256.3 157.5L258.9 160.8L261.8 164.1L265.0 167.4L268.3 170.3L271.7 173.0L275.2 175.5L278.8 177.8L286.4 182.1L293.9 185.6L301.6 188.6L309.2 191.0L320.5 193.8L327.9 195.2L338.8 196.6L346.1 197.1L356.6 197.2L363.6 196.9L373.8 195.8L380.6 194.7L390.5 192.6L391.5 192.1L392.0 191.3L392.1 190.2L391.6 189.3L381.0 179.7L375.5 175.1L374.4 175.0L368.3 176.5L365.2 177.1L362.0 177.4L358.8 177.5L355.6 177.4L352.3 177.1L349.4 176.5L346.3 175.8L343.4 174.8L340.4 173.7L337.5 172.2L334.8 170.6L332.1 168.8L329.6 166.9L327.2 164.8L324.8 162.4L320.6 157.3L318.6 154.3L315.2 148.3L313.6 145.0L312.2 141.5L310.4 135.8L309.7 135.1L307.7 134.1L307.1 133.3L307.0 132.5L307.0 128.8L307.3 129.8L307.9 130.3L332.0 140.3L343.0 145.3L351.0 149.5L358.0 153.6L366.0 159.0L375.0 165.8L383.0 172.3L401.9 188.4L402.7 188.6L403.4 188.5L409.8 186.2L415.2 184.1L415.7 183.7L416.1 183.2L416.2 182.6L416.1 182.0L415.6 181.3L409.0 177.2L401.0 171.7L382.0 157.6L375.0 152.6L368.0 147.9L361.0 143.8L356.0 141.2L350.0 138.5L344.0 136.2L338.0 134.3L319.0 129.1L308.9 126.1L308.1 126.2L307.6 126.5L307.2 126.9L307.0 127.7L307.0 121.9L307.3 122.9L308.2 123.5L318.0 125.7L335.0 129.0L342.0 130.5L350.0 132.9L358.0 136.0L365.0 139.4L373.0 144.1L381.0 149.3L399.0 161.7L409.0 167.9L414.0 170.6L419.0 173.1L424.0 175.2L429.1 177.0L429.8 177.0L430.2 176.9L435.2 174.1L441.4 170.1L447.4 165.9L453.4 161.1L456.0 158.8L456.4 158.0L456.3 156.9L455.6 156.3L454.9 156.1L443.0 157.0L438.0 157.0L433.0 156.8L426.0 156.0L419.0 154.4L412.0 152.0L404.0 148.5L396.0 144.3L380.0 134.9L373.0 131.1L366.0 127.7L360.0 125.3L355.0 123.7L350.0 122.5L345.0 121.6L340.0 121.1L319.0 120.1L314.0 119.7L308.7 119.0L308.0 119.1L307.5 119.5L307.1 120.0L307.0 120.6L307.0 114.9L307.3 115.8L308.0 116.4L312.0 116.8L320.0 117.0L336.0 116.3L343.0 116.3L350.0 116.8L357.0 118.1L364.0 120.2L371.0 123.0L378.0 126.4L397.0 136.4L403.0 139.2L408.0 141.2L414.0 143.1L420.0 144.4L426.0 145.1L433.0 145.2L438.0 144.8L444.0 144.0L464.0 139.9L473.2 138.5L473.8 138.2L474.4 137.5L476.6 134.0L478.6 130.4L482.4 122.9L485.5 115.1L486.8 111.0L487.7 107.8L487.6 107.1L487.3 106.6L486.8 106.2L486.2 106.0L483.0 106.3L479.0 107.0L474.0 108.2L470.0 109.5L465.0 111.3L446.0 119.4L438.0 122.3L433.0 123.8L429.0 124.6L424.0 125.3L420.0 125.5L416.0 125.4L412.0 125.0L408.0 124.2L403.0 122.9L399.0 121.6L394.0 119.7L379.0 113.3L372.0 110.6L365.0 108.4L359.0 107.1L355.0 106.6L351.0 106.4L347.0 106.5L342.0 107.0L336.0 107.9L324.0 110.4L319.0 111.2L314.0 111.8L308.3 112.1L307.4 112.6L307.0 113.6L307.0 108.5Z"/></svg><span class="brand-name">有限会社 晃和運輸</span></a>
      

      <nav class="hd-nav" aria-label="メニュー"><a href="/logistics" data-p="services">事業内容<small>LOGISTICS</small></a><a href="/company" data-p="company">会社情報<small>COMPANY</small></a><a href="/recruit" data-p="recruit">採用情報<small>RECRUIT</small></a><a href="/dx" data-p="dx">自社システム<small>DX</small></a><a href="/access" data-p="access">アクセス<small>ACCESS</small></a></nav><a class="hd-tel" href="tel:045-954-3111"><b>045-954-3111</b><small>TEL</small></a><a class="hd-ct" href="/contact" data-p="contact">お問い合わせ<small>CONTACT</small></a>

      <div class="header-right" id="header-right">
        <div class="header-top pc-only">
          <div class="header-contact">
            <a href="tel:045-954-3111" class="header-action-btn">TEL: 045-954-3111</a>
            <a href="/contact" class="header-action-btn" id="nav-btn-contact"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>お問い合わせ</a>
          </div>
        </div>
        

        <nav class="site-nav"><a href="/" id="menu-home" class="nav-home"><b>ホーム</b><small>HOME</small></a><a href="/logistics" id="menu-services" class="nav-services"><b>事業内容</b><small>LOGISTICS</small></a><a href="/company" id="menu-company" class="nav-company"><b>会社情報</b><small>COMPANY</small></a><a href="/recruit" id="menu-recruit" class="nav-recruit"><b>採用情報</b><small>RECRUIT</small></a><a href="/dx" id="menu-dx" class="nav-dx"><b>自社システム</b><small>DX</small></a><a href="/access" id="menu-access" class="nav-access"><b>アクセス</b><small>ACCESS</small></a></nav>
        
        <div class="header-contact sp-only menu-contact-grid">
          <div class="menu-contact-box">
            <div class="menu-contact-title">TEL</div>
            <a href="tel:045-954-3111" class="menu-contact-btn">045-954-3111</a>
          </div>
          <div class="menu-contact-box">
            <div class="menu-contact-title">CONTACT</div>
            <a href="/contact" class="menu-contact-btn">メールを送る</a>
          </div>
        </div>
      </div>

      <button class="menu-toggle" id="menu-toggle" aria-label="メニューを開閉する">
        <span class="menu-toggle-bar"></span>
        <span class="menu-toggle-bar"></span>
        <span class="menu-toggle-bar"></span>
      </button>
    </div>
  </header>
  <div class="sub-badges sp-only">
    <a href="/recruit" class="hbadge hbadge-recruit" data-badge="recruit"><span class="hbadge-dot"></span>求人募集中</a>
    <a href="/dx" class="hbadge hbadge-dx" data-badge="dx"><svg class="hb-ai" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5C12.9 8.6 15.4 11.1 21.5 12 15.4 12.9 12.9 15.4 12 21.5 11.1 15.4 8.6 12.9 2.5 12 8.6 11.1 11.1 8.6 12 2.5Z"/></svg>AI・アプリ開発</a>
  </div>
  `;

  const headerPlaceholder = document.getElementById('header-placeholder');
  if (headerPlaceholder) {
    headerPlaceholder.innerHTML = headerHTML;
  }

  // ==========================================================================
  // 2. カレントページ判定 ＆ 共通フッターHTMLの挿入
  // ==========================================================================
  let currentPage = window.location.pathname.split("/").pop() || "index";
  currentPage = currentPage.replace(".html", "") || "index";

  const isRecruitPage = (currentPage === "recruit");

  // フッターの「JOIN OUR TEAM」：採用ページと、採用情報の枠があるトップでは出しません
  const footerBannerHTML = (isRecruitPage || currentPage === "index") ? "" : `
        <div class="footer-right">
          <div class="footer-recruit-banner">
            <div class="footer-recruit-text">
              <h3>JOIN OUR TEAM</h3>
              <p><strong style="color: var(--text-main); border-bottom: 1px solid var(--accent-orange);">夏休み30日・長距離なし</strong><br>私たちと一緒に働きませんか？</p>
            </div>
            <a href="/recruit" class="footer-recruit-btn">採用情報を詳しく見る</a>
          </div>
        </div>
  `;

  const footerHTML = `
  <footer class="site-footer">
    <div class="container">
      <nav class="ft-n" aria-label="サイト内の一覧"><div><a href="/logistics" class="ft-h">事業内容<small>LOGISTICS</small></a><ul><li><a href="/logistics#school">学校給食の配送</a></li><li><a href="/logistics#daily">日用品・雑貨の配送</a></li><li><a href="/logistics#move">引越・什器の搬入</a></li><li><a href="/logistics#reason">選ばれる理由</a></li><li><a href="/logistics#area">対応エリア</a></li></ul></div><div><a href="/company" class="ft-h">会社情報<small>COMPANY</small></a><ul><li><a href="/company#message">ご挨拶</a></li><li><a href="/company#outline">会社概要</a></li><li><a href="/company#fleet">保有車両</a></li><li><a href="/company#safety">安全への取り組み</a></li><li><a href="/company#yakkan">運送約款</a></li><li><a href="/access">アクセス</a></li></ul></div><div class="ft-rc"><a href="/recruit" class="ft-h">採用情報<small>RECRUIT</small></a><ul><li><a href="/recruit#requirements">募集要項</a></li><li><a href="/faq">よくある質問</a></li><li><a href="/recruit#apply">ご応募</a></li></ul></div><div class="ft-dx"><a href="/dx" class="ft-h">自社システム<small>DX</small></a><ul><li><a href="/dx#data">KOWA AI</a></li><li><a href="/dx#systems">社内のシステム</a></li><li><a href="/dx#clients">取引先への提供</a></li><li><a href="/dx#flow">導入までの流れ</a></li></ul></div></nav>
      <div class="ft-b"><div class="ft-lg"><a href="/" class="ft-k"><svg class="brand-logo" viewBox="0 0 989 197" role="img" aria-label="KOWA"><path fill-rule="evenodd" d="M498.3 7.7L498.6 8.7L503.8 13.6L505.3 15.6L507.3 19.0L508.3 21.6L509.0 24.2L509.4 26.8L509.6 30.0L509.6 38.8L511.1 108.7L511.9 121.7L516.1 159.4L518.4 169.6L519.8 176.9L520.5 179.3L521.4 181.8L523.0 185.4L523.9 187.0L524.9 188.3L526.2 189.6L528.3 191.3L529.9 192.0L535.2 193.6L538.0 194.4L540.9 194.8L552.5 194.8L554.9 194.6L557.0 194.2L560.1 193.1L562.9 191.8L565.6 189.9L569.0 187.1L570.4 185.6L573.4 181.9L589.2 155.8L590.3 153.7L591.7 149.6L593.0 146.7L596.7 139.8L605.9 122.0L609.9 113.2L611.2 110.7L612.8 108.7L614.7 107.0L618.5 105.3L623.0 106.4L625.8 108.9L627.2 112.0L627.9 114.9L628.6 128.5L629.1 132.8L635.0 173.2L636.1 179.3L636.9 182.2L637.8 184.7L640.1 188.6L642.6 190.9L644.2 191.9L646.1 192.6L650.8 193.9L653.8 194.4L657.3 194.8L661.8 194.9L667.0 194.7L672.9 194.1L678.7 192.4L681.0 191.6L682.6 190.9L684.6 189.6L686.9 187.8L689.2 185.7L691.1 183.8L694.9 179.3L699.3 173.1L705.8 162.5L784.0 22.1L786.8 18.1L790.2 14.8L794.0 12.0L799.7 8.5L801.0 7.5L802.0 6.3L802.4 5.2L802.1 4.4L800.7 3.7L797.9 3.2L743.2 3.1L740.7 3.3L739.2 3.5L736.8 4.6L736.1 5.3L735.5 6.1L735.4 6.9L735.5 7.5L736.3 8.7L737.1 9.5L742.9 14.0L745.0 15.8L747.3 18.7L749.0 22.1L749.9 25.8L750.1 29.6L749.5 33.6L748.3 38.2L747.1 41.6L745.5 45.1L721.3 93.2L717.1 102.2L701.0 129.9L697.5 136.4L696.2 138.3L694.8 139.7L691.8 141.5L691.4 141.7L688.5 141.7L686.0 141.2L683.3 139.6L681.8 137.7L680.3 135.2L679.1 131.8L678.1 127.3L674.9 108.2L674.1 98.0L674.0 93.1L674.0 40.3L674.1 33.8L674.5 29.2L675.2 25.3L676.8 21.4L678.9 18.0L680.8 15.7L683.3 13.6L686.1 11.6L691.8 8.1L693.0 6.9L693.7 5.6L693.6 5.2L693.1 4.6L691.2 3.6L689.3 3.3L686.8 3.1L619.9 3.1L616.2 3.5L615.0 3.7L612.7 4.7L611.3 6.0L610.8 7.0L610.8 7.5L611.0 8.3L612.3 10.0L616.0 13.7L618.4 17.0L620.6 22.1L621.3 25.1L621.8 27.8L621.9 31.7L621.7 36.1L620.0 53.1L619.1 59.5L618.1 64.5L614.9 77.5L612.6 85.4L610.9 90.0L603.9 107.3L601.1 114.8L595.3 125.9L591.8 133.0L590.0 135.5L588.2 137.4L585.5 139.0L582.5 139.5L578.8 138.7L575.9 136.2L574.2 132.5L573.7 129.3L573.5 120.8L572.9 112.0L570.9 98.0L570.3 90.5L567.5 45.9L567.4 41.9L567.5 37.9L568.2 32.8L569.0 28.3L569.9 25.2L571.4 21.8L573.8 18.5L576.6 15.7L579.1 13.8L586.1 9.3L586.9 8.6L587.9 7.1L587.9 6.5L587.5 5.6L586.0 4.5L584.9 4.1L582.1 3.4L580.6 3.2L510.4 3.1L506.9 3.4L504.2 3.8L502.3 4.4L501.1 5.0L499.2 6.4L498.5 7.3ZM0.0 6.2L2.3 7.1L4.2 7.6L40.7 14.4L44.0 15.2L49.0 16.8L51.2 17.9L53.0 19.2L54.5 20.5L56.0 22.6L57.2 24.9L57.9 27.4L58.1 29.9L58.1 32.6L57.7 35.6L55.8 46.6L43.7 98.0L41.1 107.8L40.1 112.9L39.2 120.4L38.6 123.8L36.0 133.5L31.6 151.6L30.1 158.8L29.3 161.6L26.4 170.7L25.3 173.3L23.6 176.1L20.9 179.6L18.2 182.1L15.5 184.3L9.7 188.2L7.4 190.2L6.8 191.0L6.8 191.5L6.8 191.9L7.5 192.6L8.6 193.2L11.2 194.3L14.5 194.7L91.8 194.7L94.0 194.5L95.5 194.0L98.6 192.8L100.4 191.9L101.9 190.3L102.3 189.3L101.4 187.9L100.4 186.9L96.7 183.9L94.7 182.0L92.8 179.7L91.2 176.5L90.4 172.8L90.3 168.9L90.7 163.7L91.5 158.6L93.7 149.9L100.1 121.5L100.8 119.0L102.1 116.1L103.6 113.9L105.0 112.1L107.0 110.3L109.7 108.7L112.8 107.6L119.9 105.8L122.9 105.5L125.9 105.9L128.5 107.1L130.7 108.8L132.7 110.9L134.1 112.9L143.2 126.7L147.0 133.0L155.2 147.4L159.8 157.0L160.7 159.4L161.6 162.2L162.6 166.6L163.2 170.0L163.0 173.7L162.3 176.9L160.6 180.3L158.6 183.0L156.1 184.9L151.2 188.2L150.1 189.2L149.4 190.2L149.4 190.6L149.6 191.3L150.6 192.4L151.7 193.3L153.4 194.1L155.2 194.6L158.2 194.8L182.2 194.7L250.6 194.8L254.8 194.7L257.5 194.3L260.0 193.2L261.2 192.5L262.1 191.8L261.6 191.2L260.4 190.4L256.7 188.5L251.1 185.9L247.5 183.7L244.6 181.5L241.9 178.9L239.6 176.3L237.5 173.4L234.1 167.5L221.0 141.3L210.4 123.3L206.6 115.2L186.9 85.3L185.9 83.5L185.0 81.3L184.5 79.3L184.5 76.7L185.0 74.6L186.3 71.8L189.3 69.1L250.1 23.7L253.8 21.2L258.1 18.8L260.7 17.5L266.8 14.9L270.0 12.8L273.0 9.9L273.8 8.9L274.4 7.8L274.4 6.7L273.5 5.4L272.5 4.6L270.6 3.7L269.5 3.4L267.6 3.2L262.4 3.1L194.3 3.2L189.7 3.6L188.3 4.0L186.0 5.2L184.7 6.3L186.2 6.9L188.4 7.5L195.2 8.4L199.5 9.4L205.9 11.2L210.3 13.2L212.5 15.0L214.1 17.0L215.2 18.9L216.0 22.1L215.7 25.3L214.9 27.8L213.7 30.0L212.5 31.8L210.3 34.5L207.5 37.4L200.9 43.3L193.6 48.2L179.7 58.3L164.2 68.1L156.2 73.5L152.8 75.4L124.9 89.8L121.4 91.4L117.8 92.0L115.3 91.7L112.5 90.4L110.2 87.7L108.9 84.2L109.1 80.5L120.0 33.2L121.5 27.9L122.6 24.9L125.4 19.6L127.1 17.3L129.1 15.3L131.4 13.4L138.1 8.7L139.4 7.7L140.1 6.7L140.3 6.1L139.0 4.7L137.4 4.1L134.7 3.5L131.3 3.2L126.5 3.1L8.1 3.2L6.1 3.4L3.2 3.9L1.9 4.6ZM711.8 191.7L712.2 192.4L714.3 193.9L717.3 194.6L720.3 194.8L794.9 194.7L798.2 194.4L800.7 193.6L797.5 192.6L790.0 191.0L776.5 187.5L772.4 186.1L768.9 184.3L766.4 182.4L764.4 180.2L762.6 177.4L761.7 174.6L761.4 171.3L761.7 168.1L763.4 162.6L765.2 158.7L769.2 152.0L776.8 138.1L778.2 135.8L780.1 133.6L781.7 132.1L783.8 130.6L788.0 129.2L791.9 128.9L855.4 128.8L858.5 129.0L861.6 129.5L864.7 131.1L867.0 133.0L869.2 136.0L870.1 138.8L870.3 140.9L873.5 167.0L873.8 171.2L873.5 174.9L872.5 177.4L871.5 179.6L869.9 181.6L868.2 183.3L865.4 185.3L859.9 188.3L858.5 189.5L857.8 190.7L857.8 192.0L858.3 192.7L859.8 193.6L861.6 194.3L862.8 194.5L866.9 194.7L983.9 194.7L987.1 194.3L989.4 193.6L984.6 192.1L974.4 190.1L962.4 186.7L959.0 185.5L952.7 182.5L948.4 179.9L943.8 176.1L941.9 174.0L940.3 171.7L937.8 166.7L936.5 162.8L935.6 159.3L934.8 154.3L933.5 143.2L932.7 139.0L916.3 68.2L914.4 61.4L906.5 34.6L905.4 31.0L904.2 28.0L900.0 18.5L896.6 11.8L895.2 9.7L892.4 6.2L889.6 3.9L884.7 1.6L882.6 0.8L880.8 0.5L878.3 0.2L875.1 0.1L870.9 0.1L865.2 0.4L863.2 0.7L859.1 1.7L851.5 4.4L844.0 8.4L839.0 12.0L836.1 14.2L833.3 16.7L829.2 20.8L811.7 45.5L810.0 48.2L771.3 114.1L766.6 124.2L751.1 151.2L746.6 159.3L740.0 169.4L736.1 174.5L730.9 179.5L728.3 181.3L725.5 183.0L721.2 185.4L715.9 187.9L714.0 189.0L712.3 190.6ZM841.1 39.8L843.7 39.4L846.8 39.9L848.7 41.2L850.1 42.3L851.5 44.0L852.5 46.1L853.1 48.2L854.6 55.2L861.2 81.6L863.2 94.2L865.6 103.3L865.9 106.6L865.5 109.8L864.7 111.9L863.6 113.8L861.3 116.2L858.4 117.5L855.2 118.1L812.3 118.1L804.1 118.3L802.0 117.8L800.0 116.9L797.1 114.6L795.7 111.2L795.4 108.7L795.7 106.5L796.5 104.0L797.9 101.5L802.5 95.1L814.6 77.2L816.0 75.0L818.4 69.9L831.6 50.1L835.2 44.4L836.7 42.4L838.8 40.8ZM307.2 107.4L307.6 102.6L308.6 94.3L310.4 86.1L312.7 78.1L315.7 70.2L317.5 66.3L321.3 59.0L325.7 52.1L330.5 45.7L335.8 39.8L341.4 34.6L344.4 32.2L350.4 28.1L356.7 24.8L359.9 23.4L363.1 22.2L366.4 21.2L369.7 20.5L372.9 19.9L376.1 19.6L379.2 19.5L382.4 19.6L385.5 19.9L388.6 20.5L391.7 21.2L394.8 22.2L397.7 23.4L400.4 24.7L403.1 26.3L405.8 28.1L408.3 30.0L410.9 32.3L413.2 34.6L415.4 37.2L417.5 39.8L421.2 45.6L422.8 48.7L425.7 55.4L428.0 62.6L429.6 70.1L430.6 78.1L430.9 86.1L430.7 90.2L430.0 98.5L429.4 102.7L428.0 109.4L428.2 110.2L428.5 110.7L429.4 111.4L430.4 111.5L433.0 110.6L437.0 109.0L441.0 107.2L447.0 104.1L463.0 95.3L468.0 92.9L472.0 91.1L477.0 89.2L481.0 88.0L485.0 87.2L489.9 86.6L490.8 86.2L491.3 85.5L491.6 84.8L491.6 80.9L491.3 76.7L490.8 72.1L490.1 67.9L489.2 63.6L487.9 59.3L486.4 55.1L484.6 50.9L482.6 47.1L480.4 43.3L477.7 39.5L475.1 36.2L472.2 32.9L469.0 29.6L465.8 26.8L462.4 24.1L458.8 21.5L455.2 19.2L447.7 15.0L440.1 11.4L432.5 8.5L424.8 6.0L417.2 4.0L406.1 1.8L398.7 0.7L388.0 -0.1L380.8 -0.3L370.5 0.1L363.6 0.8L353.4 2.3L343.5 4.4L333.7 7.0L324.0 10.3L317.5 12.9L308.1 17.3L301.7 20.7L292.4 26.4L286.3 30.7L280.3 35.5L274.5 40.8L269.0 46.5L263.9 52.6L259.1 59.3L254.9 66.4L251.2 73.9L248.1 81.7L245.5 90.1L243.7 98.4L243.1 102.8L242.6 107.1L242.4 111.7L242.4 116.1L242.7 120.5L243.1 124.7L243.9 129.1L244.9 133.6L246.1 137.7L247.6 141.9L249.4 146.1L251.4 149.9L253.6 153.7L256.3 157.5L258.9 160.8L261.8 164.1L265.0 167.4L268.3 170.3L271.7 173.0L275.2 175.5L278.8 177.8L286.4 182.1L293.9 185.6L301.6 188.6L309.2 191.0L320.5 193.8L327.9 195.2L338.8 196.6L346.1 197.1L356.6 197.2L363.6 196.9L373.8 195.8L380.6 194.7L390.5 192.6L391.5 192.1L392.0 191.3L392.1 190.2L391.6 189.3L381.0 179.7L375.5 175.1L374.4 175.0L368.3 176.5L365.2 177.1L362.0 177.4L358.8 177.5L355.6 177.4L352.3 177.1L349.4 176.5L346.3 175.8L343.4 174.8L340.4 173.7L337.5 172.2L334.8 170.6L332.1 168.8L329.6 166.9L327.2 164.8L324.8 162.4L320.6 157.3L318.6 154.3L315.2 148.3L313.6 145.0L312.2 141.5L310.4 135.8L309.7 135.1L307.7 134.1L307.1 133.3L307.0 132.5L307.0 128.8L307.3 129.8L307.9 130.3L332.0 140.3L343.0 145.3L351.0 149.5L358.0 153.6L366.0 159.0L375.0 165.8L383.0 172.3L401.9 188.4L402.7 188.6L403.4 188.5L409.8 186.2L415.2 184.1L415.7 183.7L416.1 183.2L416.2 182.6L416.1 182.0L415.6 181.3L409.0 177.2L401.0 171.7L382.0 157.6L375.0 152.6L368.0 147.9L361.0 143.8L356.0 141.2L350.0 138.5L344.0 136.2L338.0 134.3L319.0 129.1L308.9 126.1L308.1 126.2L307.6 126.5L307.2 126.9L307.0 127.7L307.0 121.9L307.3 122.9L308.2 123.5L318.0 125.7L335.0 129.0L342.0 130.5L350.0 132.9L358.0 136.0L365.0 139.4L373.0 144.1L381.0 149.3L399.0 161.7L409.0 167.9L414.0 170.6L419.0 173.1L424.0 175.2L429.1 177.0L429.8 177.0L430.2 176.9L435.2 174.1L441.4 170.1L447.4 165.9L453.4 161.1L456.0 158.8L456.4 158.0L456.3 156.9L455.6 156.3L454.9 156.1L443.0 157.0L438.0 157.0L433.0 156.8L426.0 156.0L419.0 154.4L412.0 152.0L404.0 148.5L396.0 144.3L380.0 134.9L373.0 131.1L366.0 127.7L360.0 125.3L355.0 123.7L350.0 122.5L345.0 121.6L340.0 121.1L319.0 120.1L314.0 119.7L308.7 119.0L308.0 119.1L307.5 119.5L307.1 120.0L307.0 120.6L307.0 114.9L307.3 115.8L308.0 116.4L312.0 116.8L320.0 117.0L336.0 116.3L343.0 116.3L350.0 116.8L357.0 118.1L364.0 120.2L371.0 123.0L378.0 126.4L397.0 136.4L403.0 139.2L408.0 141.2L414.0 143.1L420.0 144.4L426.0 145.1L433.0 145.2L438.0 144.8L444.0 144.0L464.0 139.9L473.2 138.5L473.8 138.2L474.4 137.5L476.6 134.0L478.6 130.4L482.4 122.9L485.5 115.1L486.8 111.0L487.7 107.8L487.6 107.1L487.3 106.6L486.8 106.2L486.2 106.0L483.0 106.3L479.0 107.0L474.0 108.2L470.0 109.5L465.0 111.3L446.0 119.4L438.0 122.3L433.0 123.8L429.0 124.6L424.0 125.3L420.0 125.5L416.0 125.4L412.0 125.0L408.0 124.2L403.0 122.9L399.0 121.6L394.0 119.7L379.0 113.3L372.0 110.6L365.0 108.4L359.0 107.1L355.0 106.6L351.0 106.4L347.0 106.5L342.0 107.0L336.0 107.9L324.0 110.4L319.0 111.2L314.0 111.8L308.3 112.1L307.4 112.6L307.0 113.6L307.0 108.5Z"/></svg><span class="brand-name">有限会社 晃和運輸</span></a></div><div class="ft-a"><b>有限会社晃和運輸</b><p>〒241-0806<br><a href="https://maps.google.com/?q=神奈川県横浜市旭区下川井町2098-1" target="_blank" rel="noopener noreferrer">神奈川県横浜市旭区<wbr><i class="ft-nw">下川井町2098-1</i></a></p><p><a href="tel:045-954-3111">TEL 045-954-3111</a><span>FAX 045-954-3112</span></p></div></div>
      <div class="footer-bottom">
        <p>© 2026 有限会社晃和運輸</p>
        <p style="margin: 0;">
          <a href="/sitepolicy" class="footer-policy-link">プライバシーポリシー</a>

        </p>
      </div>
    </div>
  </footer>
  `;

  const footerPlaceholder = document.getElementById('footer-placeholder');
  if (footerPlaceholder) {
    footerPlaceholder.innerHTML = footerHTML;
  }

  // ==========================================================================
  // 3. メニューの自動色変え
  // ==========================================================================
  if (currentPage === "index" || currentPage === "") {
    const el = document.getElementById("menu-home");
    if (el) el.style.color = "var(--accent-cyan)";
  } else if (currentPage === "logistics") {
    const el = document.getElementById("menu-services");
    if (el) el.style.color = "var(--accent-red)";
  } else if (currentPage === "company") {
    const el = document.getElementById("menu-company");
    if (el) el.style.color = "var(--accent-green)";
  } else if (currentPage === "recruit") {
    const el = document.getElementById("menu-recruit");
    if (el) el.style.color = "var(--accent-orange)";
  } else if (currentPage === "faq") {
    const el = document.getElementById("menu-recruit");
    if (el) el.style.color = "var(--accent-orange)";
  } else if (currentPage === "access") { 
    const el = document.getElementById("menu-company");
    if (el) el.style.color = "var(--primary-blue)";
  } else if (currentPage === "contact") {
    const btn = document.getElementById("nav-btn-contact");
    if (btn) {
      btn.style.borderColor = "var(--accent-orange)";
      btn.style.color = "var(--accent-orange)";
      btn.style.backgroundColor = "rgba(255, 157, 0, 0.05)";
    }
  }

  // ==========================================================================
  // 4. ヘッダースクロール ＆ ハンバーガー＆フェードイン
  // ==========================================================================
  const headerEl = document.getElementById('header');
  // passive: true にすると、ブラウザがこの処理を待たずにスクロールできます
  window.addEventListener('scroll', () => {
    if (headerEl) {
      headerEl.classList.toggle('scrolled', window.scrollY > 50);
    }
  }, { passive: true });

  const hdPage = location.pathname.replace(/^\/|\.html$/g, '').replace('logistics', 'services');
  document.querySelectorAll('.site-header [data-p]').forEach((a) => { if (a.dataset.p === hdPage) a.setAttribute('aria-current', 'page'); });
  const menuToggle = document.getElementById('menu-toggle');
  const headerRight = document.getElementById('header-right');
  const navLinks = document.querySelectorAll('.site-nav a, .header-action-btn, .menu-contact-btn, .menu-badges a');

  if (menuToggle && headerRight) {
    // メニューを開いているあいだ背後をスクロールさせないための処理。
    // ここで大事なのは「position: fixed を当てる前にスクロール位置を控えておく」こと。
    // fixed を先に当てるとページの高さが無くなって window.scrollY が 0 になってしまい、
    // 閉じたときに一番上へ戻ってしまいます。
    let savedScrollY = 0;

    const lockScroll = () => {
      savedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      document.body.style.top = `-${savedScrollY}px`;
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      document.body.classList.add('menu-open');
    };

    const unlockScroll = () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open');
      window.scrollTo(0, savedScrollY); // 見ていた位置に戻す
    };

    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('is-active');
      const opened = headerRight.classList.toggle('is-active');
      if (opened) {
        lockScroll();
      } else {
        unlockScroll();
      }
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (!headerRight.classList.contains('is-active')) return;
        menuToggle.classList.remove('is-active');
        headerRight.classList.remove('is-active');
        unlockScroll();
      });
    });

    // 保険：メニューが閉じているのに背後の固定だけが残っていたら、必ず解除します。
    // 原因が何であれ「見た目は正常なのにスクロールできない」状態を自動で復旧させます。
    const releaseStuckScroll = () => {
      if (headerRight.classList.contains('is-active')) return;
      document.body.classList.remove('menu-open');
      if (document.body.style.position === 'fixed' || document.body.style.overflow === 'hidden') {
        const y = parseInt(document.body.style.top || '0', 10) * -1;
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        if (y > 0) window.scrollTo(0, y);
      }
    };
    releaseStuckScroll();
    window.addEventListener('resize', releaseStuckScroll);
    window.addEventListener('pageshow', releaseStuckScroll);
    document.addEventListener('visibilitychange', releaseStuckScroll);

    // ★重要：メニューを開いたまま画面幅がPCサイズになると、
    //   メニュー自体は見えなくなるのに背後の固定だけが残り、
    //   ページが一切スクロールできなくなります（見た目は正常なので原因が分かりにくい）。
    //   ウィンドウの拡大、ブラウザの拡大縮小、外部ディスプレイの抜き差しなどで起きます。
    //   幅が戻ったら、メニューを閉じて固定も必ず解除します。
    window.addEventListener('resize', () => {
      if (!headerRight.classList.contains('is-active')) return;
      if (window.matchMedia('(min-width: 769px)').matches) {
        menuToggle.classList.remove('is-active');
        headerRight.classList.remove('is-active');
        unlockScroll();
      }
    });
  }

  // マーキー（KOWA LOGISTICS の帯）は、画面に入っていないあいだだけ止めます。
  // スクロール中は止めません（GPUで動かしているので重くならず、止めると指を置いたとき帯が固まって見えるため）
  const marquee = document.querySelector('.marquee-text');
  if (marquee) {
    const marqueeObserver = new IntersectionObserver((entries) => {
      marquee.style.animationPlayState = entries[0].isIntersecting ? 'running' : 'paused';
    });
    marqueeObserver.observe(marquee);
  }

  // スマホ右下の縦長ボタン（応募する・相談する）：目的の場所まで来たら消し、上に戻ったらまた出します
  const sideCta = document.querySelector('.side-cta');
  const sideCtaEnd = sideCta && document.querySelector(sideCta.dataset.hideAt);
  if (sideCtaEnd) {
    // 判定の範囲を上へ大きく広げ、「目的の場所が画面の下端より上に来たか」だけで決めます
    // （一番下から一気に上へ戻っても、ちゃんと出し直せます）
    new IntersectionObserver((entries) => {
      sideCta.classList.toggle('is-hidden', entries[entries.length - 1].isIntersecting);
    }, { rootMargin: '100000px 0px 0px 0px' }).observe(sideCtaEnd);
  }

  // スマホ：ヘッダー下のバッジ帯。そのページ（採用・DX）では出さず、
  // トップでは「採用情報」「INNOVATION」の枠が画面に見えているあいだだけ消します
  const subBadges = document.querySelector('.sub-badges');
  if (subBadges) {
    document.body.classList.add('has-subbar');
    const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
    const setBadge = (key, hide) => {
      const el = subBadges.querySelector(`[data-badge="${key}"]`);
      if (el) {
        el.classList.toggle('is-off', hide);
        el.setAttribute('aria-hidden', hide ? 'true' : 'false');
        el.tabIndex = hide ? -1 : 0;
      }
      subBadges.classList.toggle('is-empty', !subBadges.querySelector('a:not(.is-off)'));
    };
    // 開いた直後は動かさずに消す（ページを開くたびに帯が動いて見えないように）
    subBadges.classList.add('no-anim');
    if (path.endsWith('/recruit')) { setBadge('recruit', true); setBadge('dx', true); }
    if (path.endsWith('/dx')) setBadge('dx', true);
    setTimeout(() => subBadges.classList.remove('no-anim'), 600);
    // iPhoneのSafariでは、スクロール中に光の帯が途中で固まることがあるため、
    // スクロールしている間は帯を隠し、止まったら最初から流し直します
    let scrollTimer = 0;
    window.addEventListener('scroll', () => {
      if (!scrollTimer) subBadges.classList.add('is-scrolling');
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => { scrollTimer = 0; subBadges.classList.remove('is-scrolling'); }, 250);
    }, { passive: true });
    [['recruit', document.getElementById('採用情報')], ['dx', document.querySelector('.inv')]].forEach(([key, target]) => {
      if (!target) return;
      new IntersectionObserver((entries) => {
        setBadge(key, entries[entries.length - 1].isIntersecting);
      }).observe(target);
    });
  }

  // スクロールフェードイン
  // 写真は、画面に入る前に読み込みと展開を済ませておく（動いている最中に展開すると、Safariで止まって見えるため）
  const ready = new WeakMap();
  const prepare = (el) => {
    if (!ready.has(el)) {
      ready.set(el, Promise.all([...el.querySelectorAll('img')].map(img => {
        img.loading = 'eager';
        return img.decode ? img.decode().catch(() => {}) : null;
      })));
    }
    return ready.get(el);
  };
  const nearObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        nearObserver.unobserve(entry.target);
        prepare(entry.target);
      }
    });
  }, { rootMargin: '900px 0px' });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        observer.unobserve(el);
        // 写真の準備を待ってから動かす。0.15秒で待つのをやめる
        Promise.race([prepare(el), new Promise(r => setTimeout(r, 150))])
          .then(() => requestAnimationFrame(() => el.classList.add('visible')));
      }
    });
  }, { root: null, rootMargin: '0px 0px -20px 0px', threshold: 0 });
  
  setTimeout(() => {
    document.querySelectorAll('.fade-up').forEach(el => { nearObserver.observe(el); observer.observe(el); });
  }, 100);
});
// タッチ・クリックした場所に、水の雫が落ちたような波紋を出す
// ・操作は一切じゃましない（passive・pointer-events:none・preventDefault なし）
// ・同時に出すのは最大6つまで。動きを減らす設定の端末では出さない
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let alive = 0;
  function drop(x, y, extra) {
    if (alive >= 6) return;
    const el = document.createElement('span');
    el.className = 'tap-drop' + (extra ? ' second' : '');
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.setAttribute('aria-hidden', 'true');
    alive++;
    const done = () => { if (el.parentNode) { el.parentNode.removeChild(el); alive--; } };
    el.addEventListener('animationend', done);
    setTimeout(done, 2200); // animationend が来なかったときの保険
    document.body.appendChild(el);
  }
  // スクロールの指の動きでは出さない（指を置いた瞬間に出すとスクロールの出だしが重くなるため、
  // 動かさずに離した「タップ」の時だけ出す）
  let start = null;
  document.addEventListener('pointerdown', (e) => {
    start = (e.button && e.button !== 0) ? null : { x: e.clientX, y: e.clientY, t: e.timeStamp };
  }, { passive: true });
  document.addEventListener('pointercancel', () => { start = null; }, { passive: true });
  document.addEventListener('pointerup', (e) => {
    const s = start; start = null;
    if (!s || Math.abs(e.clientX - s.x) > 10 || Math.abs(e.clientY - s.y) > 10 || e.timeStamp - s.t > 600) return;
    drop(e.clientX, e.clientY, false);
    drop(e.clientX, e.clientY, true);       // 少し遅れてもう1つ（雫の二重の輪）
  }, { passive: true });
})();

(function(){var h=document.querySelector('.hero-catch');if(!h||!matchMedia('(max-width: 768px)').matches)return;function f(){h.style.fontSize='';var w=h.parentElement.clientWidth,r=document.createRange();r.selectNodeContents(h);var t=r.getBoundingClientRect().width;if(t>w*1.06)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*w/t+'px'}f();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(f)})();

document.addEventListener("DOMContentLoaded",function(){var p=(location.pathname.split("/").pop()||"").replace(".html","");if(/^dx$/.test(p)){var a=document.getElementById("menu-dx");if(a)a.setAttribute("aria-current","page")}if(/^access$/.test(p)){var c=document.getElementById("menu-company"),d=document.getElementById("menu-access");if(c)c.removeAttribute("style");if(d)d.setAttribute("aria-current","page")}});

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".wk-b");if(!b)return;var o=b.closest(".wk").classList.toggle("on");b.setAttribute("aria-expanded",o)});
