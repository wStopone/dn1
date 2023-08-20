
int sensorPin = A0;    // 设定A0口为传感器模拟信号端
float sensorValue = 0;  // 存储传感器读取到的值

void setup() {
  Serial.begin(115200); //串口波特率为115200
  Serial.println("turbidity TEST......");
}

void loop() {
  sensorValue = median_filtering();
  Serial.print("turbidity value is ");
  Serial.println(sensorValue);
  delay(30);
}

#define median_filtering_length 3

float median_filtering(){
  int senseV[median_filtering_length];

  for(int i = 0; i < median_filtering_length; i++){
    senseV[i] = analogRead(sensorPin);
    delay(3);
  }

  for(int i = 0; i < median_filtering_length; i++ ){
    for(int k = i; k <median_filtering_length; k++ ){
      if(senseV[i] > senseV[k]){
          int tmp = senseV[i];
          senseV[i] = senseV[k];
          senseV[k] = tmp;
      }
    }  
  }
  float sv = (senseV[median_filtering_length/2]*100.0/1024.0);
  return sv;
}
