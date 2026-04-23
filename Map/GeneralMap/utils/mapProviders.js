/**
 * Map provider definitions for maptalks
 * Includes URL templates and projection configurations
 */

export const MAP_PROVIDERS = [
  {
    id: 'amap',
    name: '高德地图',
    projection: 'EPSG:3857',
    coordSystem: 'GCJ02',
    zoomOffset: 0,
    labelLayer: {
      urlTemplate: 'http://wprd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scl=1&style=8&ltype=6&x={x}&y={y}&z={z}',
      subdomains: ['1', '2', '3', '4']
    },
    layers: [
      {
        id: 'amap-vector',
        name: '矢量图',
        type: 'vector',
        urlTemplate: 'http://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&scl=1&ltype=7&x={x}&y={y}&z={z}',
        subdomains: ['1', '2', '3', '4'],
        cssFilter: 'invert(80%) sepia(60%) saturate(425%) hue-rotate(181deg) brightness(90%) contrast(104%)'
      },
      {
        id: 'amap-satellite',
        name: '卫星图',
        type: 'satellite',
        urlTemplate: 'http://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
        subdomains: ['1', '2', '3', '4']
      }
    ]
  },
  {
    id: 'tdt',
    name: '天地图',
    projection: 'EPSG:3857',
    coordSystem: 'WGS84',
    zoomOffset: 0,
    labelLayer: {
      urlTemplate: 'https://t{s}.tianditu.gov.cn/DataServer?T=cia_w&X={x}&Y={y}&L={z}&tk=074d4a21c8f34a3a20cd1f69f81b26bf',
      subdomains: ['0', '1', '2', '3', '4', '5', '6']
    },
    layers: [
      {
        id: 'tdt-vector',
        name: '矢量图',
        type: 'vector',
        urlTemplate: 'https://t{s}.tianditu.gov.cn/DataServer?T=vec_w&X={x}&Y={y}&L={z}&tk=074d4a21c8f34a3a20cd1f69f81b26bf',
        subdomains: ['0', '1', '2', '3', '4', '5', '6'],
        cssFilter: 'invert(80%) sepia(60%) saturate(425%) hue-rotate(181deg) brightness(90%) contrast(104%)'
      },
      {
        id: 'tdt-satellite',
        name: '卫星图',
        type: 'satellite',
        urlTemplate: 'https://t{s}.tianditu.gov.cn/DataServer?T=img_w&X={x}&Y={y}&L={z}&tk=074d4a21c8f34a3a20cd1f69f81b26bf',
        subdomains: ['0', '1', '2', '3', '4', '5', '6']
      }
    ]
  },
  {
    id: 'baidu',
    name: '百度地图',
    projection: 'baidu',
    coordSystem: 'BD09',
    zoomOffset: 1,
    labelLayer: {
      urlTemplate: 'https://maponline{s}.bdimg.com/tile/?qt=tile&styles=sl&v=083&x={x}&y={y}&z={z}',
      subdomains: ['0', '1', '2', '3']
    },
    layers: [
      {
        id: 'baidu-vector',
        name: '矢量图',
        type: 'vector',
        urlTemplate: 'https://maponline{s}.bdimg.com/tile/?qt=vtile&styles=pl&from=jsapi2_0&x={x}&y={y}&z={z}&scaler=1&udt=',
        subdomains: ['0', '1', '2', '3'],
        cssFilter: 'invert(80%) sepia(60%) saturate(425%) hue-rotate(181deg) brightness(90%) contrast(104%)'
      },
      {
        id: 'baidu-satellite',
        name: '卫星图',
        type: 'satellite',
        urlTemplate: 'https://maponline{s}.bdimg.com/starpic/?qt=satepc&u=x={x};y={y};z={z};v=009;type=sate&fm=46&app=webearth2&v=009&udt=',
        subdomains: ['0', '1', '2', '3']
      }
    ]
  },
  {
    id: 'tencent',
    name: '腾讯地图',
    projection: 'EPSG:3857',
    coordSystem: 'GCJ02',
    zoomOffset: 0,
    labelLayer: {
      urlTemplate: 'http://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={y}&styleid=2',
      subdomains: ['0', '1', '2', '3'],
      tileSystem: 'tms-global-mercator'
    },
    layers: [
      {
        id: 'tencent-vector',
        name: '矢量图',
        type: 'vector',
        urlTemplate: 'https://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={y}&styleid=1&scene=0&version=232',
        subdomains: ['0', '1', '2', '3'],
        tileSystem: 'tms-global-mercator',
        cssFilter: 'invert(80%) sepia(60%) saturate(425%) hue-rotate(181deg) brightness(90%) contrast(104%)'
      },
      {
        id: 'tencent-satellite',
        name: '卫星图',
        type: 'satellite',
        urlTemplate: (x, y, z, s) => `https://p${s}.map.gtimg.com/sateTiles/${z}/${Math.floor(x / 16.0)}/${Math.floor(y / 16.0)}/${x}_${y}.jpg`,
        subdomains: ['0', '1', '2', '3'],
        tileSystem: 'tms-global-mercator'
      }
    ]
  },
  {
    id: 'shipxy',
    name: '船讯网地图',
    projection: 'EPSG:3857',
    coordSystem: 'GCJ02',
    zoomOffset: 0,
    layers: [
      {
        id: 'shipxy-vector',
        name: '矢量图',
        type: 'vector',
        urlTemplate: 'https://gdtc.shipxy.com/tile.g?z={z}&x={x}&y={y}',
        renderer: 'canvas',
        cssFilter: 'invert(80%) sepia(60%) saturate(425%) hue-rotate(181deg) brightness(90%) contrast(104%)'
      },
      {
        id: 'shipxy-satellite',
        name: '卫星图',
        type: 'satellite',
        urlTemplate: 'https://gwxc.shipxy.com/tile.g?z={z}&x={x}&y={y}',
        renderer: 'canvas'
      },
      {
        id: 'shipxy-chart',
        name: '海图',
        type: 'chart',
        urlTemplate: 'https://m12.shipxy.com/tile.c?l=Na&m=o&x={x}&y={y}&z={z}',
        renderer: 'canvas'
      }
    ]
  }
];

export const getProviderById = (id) => MAP_PROVIDERS.find(p => p.id === id);
