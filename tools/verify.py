from PIL import Image,ImageDraw
out=Image.new('L',(1080,20*48),255)
for i in range(20):
 for j in range(65):
  im=Image.open(f'../questions/{i}-{j+1}.jpg')
  if im.height<55 or im.height>1850:print(i,j+1,im.size)
  x=j%22*49;y=(i*3+j//22)*16
  out.paste(im.crop((0,0,205,55)).resize((49,15)),(x,y))
out.save('test.png')
