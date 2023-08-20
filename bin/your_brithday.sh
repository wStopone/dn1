#!/bin/bash
   
read -p "Pleas input your birthday (MMDD, 例如> 0709): " bir
now=`date +%m%d`
if [ "$bir" == "$now" ]; then
	
	echo "Happy Birthday to you!!!"

elif [ "$bir" -gt "$now" ]; then
	
	year=`date +%Y`
	total_d=$(($((`date --date="$year$bir" +%s`-`date +%s`))/60/60/24))
	echo "Your birthday will be $total_d later"
else
	year=$((`date +%Y`+1))
	total_d=$(($((`date --date="$year$bir" +%s`-`date +%s`))/60/60/24))
	echo "Your birthday will be $total_d later"
fi
#total_d=$(($((`date --date="$year$bir" +%s`-`date +%s`))/60/60/24))
#`date --date="$year$bir" +%s` 生日年月日-单位为秒
#`date +%s` 当前年月日 单位为秒
#生日年月日-当前年月日

