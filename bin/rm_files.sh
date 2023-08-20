#!/bin/bash
echo -e "这是删除文件脚本\n"
#read -p "输入删除文件的名称:" file_name

test ! -e ${1} && echo "${1}文件不存在" && exit 0

for file_name in `cat ${1}`
do
	test ! -e ${file_name} && echo "${file_name}文件不存在" && exit 0

	if [ test -f ${file_name} ]; then
		git rm --cache ${file_name}
	else
		git rm -r ${file_name}
	fi

	git commit -m "删除 ${file_name}"
	git add ${file_name}
	git stash
	string=$(git push origin master)
	result=$(git push origin master | grep 'error')
	if [ "${result}" != "" ]; then
		echo -e "云端与本地需要同步，云端先更新了，现在进行拉取\n"
		git pull --rebase origin master
		echo -e "\a拉取完毕，进行同步\n"
		git push origin master
	fi
done

exit 0
