#!/bin/bash


read -p "是否要上传远程 y/n？" relust

if [ "${relust}" == "y" ]; then

	for file_name in `cat ${1}`
	do
		git add ${file_name}
		read -p "请输入提交备注:" relust

		git commit -m "${relust}"

	        git pull --rebase origin master
		git push origin master
	done
fi

exit 0
