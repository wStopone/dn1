

Page({

  /**
   * 页面的初始数据
   */
  data: {
    fullscreen: true,
    imageUrl: 'http://192.168.192.126:8081/',
    //http://192.168.192.213:8081
    //http://192.168.192.149:8081/
  },
  setimageUrl(e){
    this.setValue('imageUrl',e.detail.value);
    console.log('设置了imageUrl'+this.data.imageUrl);
    wx.setStorageSync('imageUrl', this.data.imageUrl);
  },

  shuaxin(){
    this.get_my_data('imageUrl');
  },

  setValue (key, value) {
    this.setData({
      [key]: value,
    });
    //console.log('设置了新的数据')
  },

  get_my_data(dataname){
    var data = wx.getStorageSync(dataname)
    if(data)
    {
      console.log('读取到了本地'+dataname+'的数据');
      this.setValue (dataname, data);
    }
    else 
    {
      console.log('本地没有'+dataname+'的数据');
    }
  },


  openFullscreen: function () {
    this.setData({
      fullscreen: true
    });
  },
  
  closeFullscreen: function () {
    this.setData({
      fullscreen: false
    });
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
    //读取本地数据覆写一次
    this.get_my_data('imageUrl');
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.get_my_data('imageUrl');
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
 // 当页面隐藏时，停止视频播放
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

  },



})