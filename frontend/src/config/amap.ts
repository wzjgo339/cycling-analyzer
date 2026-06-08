import AMapLoader from '@amap/amap-jsapi-loader';

const AMAP_KEY = import.meta.env.VITE_AMAP_WEB_KEY || '';
const SECURITY_CODE = import.meta.env.VITE_AMAP_SECURITY_JS_CODE || '';

let AMapLib: any = null;

export async function initAMap(): Promise<any> {
  if (AMapLib) return AMapLib;

  window._AMapSecurityConfig = {
    securityJsCode: SECURITY_CODE,
  };

  AMapLib = await AMapLoader.load({
    key: AMAP_KEY,
    version: '2.0',
    plugins: ['AMap.Scale', 'AMap.ToolBar'],
  });

  return AMapLib;
}
