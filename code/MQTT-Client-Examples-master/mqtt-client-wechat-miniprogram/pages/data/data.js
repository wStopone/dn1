// pages/data/data.js
const index = require('../index/index.js')
const app = getApp();

Page({

  /**
   * 页面的初始数据
   */
  data: {
    tableData: [
      { name: 'TDS', value: '100mg/L' },
      { name: 'PH', value: '7.5' },
      { name: '水温', value: '25°C' },
      //{ name: '含氧量', value: '8ppm' },
      { name: '浊度', value: '10 NTU' },

      
      { name: '环境温度', value: '10 ℃' },
      { name: '环境湿度', value: '10 %' },
      { name: '大气压强', value: '10 Pa' },
      { name: '海拔高度', value: '10 m' },
      { name: '环境光照', value: '10 %' },
      
    ],
  },

  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    if(app.globalDate.isForeground == true){
      app.globalDate.isForeground = false;
      //index.reconnect();
    }

    this.timer = setInterval(() => {
      // 模拟获取新的数据
      let TDS = app.globalDate.ship_TDS.toString();
      let PH = app.globalDate.ship_PH.toString();
      let temp = app.globalDate.ship_temp.toString();
      let DO = app.globalDate.ship_DO.toString();
      let NTU = app.globalDate.ship_NTU.toString();

      let ship_tempe_DHT11 = app.globalDate.ship_tempe_DHT11.toString();
      let ship_hum_DHT11 = app.globalDate.ship_hum_DHT11.toString();
      let ship_Pressure = app.globalDate.ship_Pressure.toString();
      let ship_H = app.globalDate.ship_H.toString();
      let ship_light = app.globalDate.ship_light.toString();

      const newData = [
        { name: 'TDS', value:  TDS + 'mg/L'},
        { name: 'PH', value: PH  },
        { name: '水温', value: temp + '°C' },
        //{ name: '含氧量', value: DO + 'ppm' },
        { name: '浊度', value: NTU + 'NTU' },
        
        { name: '环境温度', value: ship_tempe_DHT11 + '℃' },
        { name: '环境湿度', value: ship_hum_DHT11 + '%' },
        { name: '大气压强', value: ship_Pressure + 'Pa' },
        { name: '海拔高度', value: ship_H + 'm' },
        { name: '环境光照', value: ship_light + '%' },
        
      ];
  
      // 更新表格数据
      this.setData({
        tableData: newData
      });//刷新水质数据信息
      }, 100); // 每隔1ms秒更新一次

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    clearInterval(this.timer); // 清除定时器
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})