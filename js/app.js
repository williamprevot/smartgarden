/* SmartGarden : calculs et affichage. Généré depuis la page maître (artifact).
   Les données climatiques, carburant, El Niño et mercuriales embarquées ici servent de secours ;
   l'appli charge ensuite les fichiers de data/ puis la base Supabase si elle est configurée. */
(function(){
'use strict';

/* ---------- Climat : archive des relevés mensuels (Météo-France via Infoclimat), fenêtre glissante de 120 mois ---------- */
let CLIMAT = {"version":1,"source":"Relevés mensuels des stations Météo-France (via Infoclimat ; Cayenne-Rochambeau sept. et oct. 2026 : résumés mensuels de Météo-France Guyane) : pluie totale (mm), température moyenne et moyenne des maximales (°C). null = mois non terminé ou manquant. Ensoleillement (s, heures par mois) : station Météo-France de Cayenne-Rochambeau.","maj":"2026-11-30","stations":{"cay":{"nom":"Cayenne-Rochambeau","infoclimat":"81405","slug":"cayenne-matoury","annees":{"2015":{"p":[405.5,260.8,595.3,184.3,566.7,470.9,253.2,167.4,46.8,73.3,54.7,310.7],"t":[26.7,26.4,26.4,27.1,26.7,27.0,27.0,27.3,27.9,27.8,27.6,27.1],"x":[29.8,29.4,29.2,30.1,29.6,30.7,31.2,31.6,32.9,32.9,32.2,30.4],"s":[100,85.7,68.5,118.2,94.1,164.6,191.6,195.5,281.5,295,230.8,129.5]},"2016":{"p":[78.2,305.3,363.7,544.0,591.3,429.4,176.7,145.9,69.6,25.9,19.6,537.0],"t":[26.7,27.0,27.2,27.4,27.6,27.1,27.3,27.6,27.7,27.8,27.7,26.9],"x":[30.0,29.5,30.1,30.5,31.0,31.1,31.8,32.4,32.8,33.2,32.7,30.3],"s":[120.3,47.7,82.9,107.3,125.5,153.4,205.3,233.5,257.7,259.8,237.7,120.7]},"2017":{"p":[534.6,315.2,360.6,524.9,816.5,379.6,328.6,85.0,56.2,38.0,155.5,643.5],"t":[26.3,26.5,26.7,27.1,26.9,27.3,27.3,27.8,28.4,27.9,27.4,26.7],"x":[29.4,29.7,29.6,30.0,30.2,31.2,31.8,32.8,33.2,32.7,31.8,29.9],"s":[79.6,74.9,87.7,102.4,113.7,136.6,188.7,244.5,192.5,137.1,200,121.6]},"2018":{"p":[242.5,348.9,315.5,463.1,649.4,296.3,419.9,93.1,34.4,12.7,218.8,390.8],"t":[26.7,25.9,27.1,26.9,26.7,26.7,26.7,27.2,27.8,27.9,27.3,26.6],"x":[29.8,28.7,30.0,30.1,29.6,30.5,30.6,32.0,32.9,33.1,31.3,29.6],"s":[137.2,84.7,136,110.1,102.1,147.5,168.2,166.6,101.6,260.9,178.3,134.9]},"2019":{"p":[178.3,90.8,35.4,165.8,657.1,458.7,398.9,200.4,66.5,25.9,140.0,554.3],"t":[26.8,27.0,27.0,27.3,27.1,27.0,26.8,27.2,27.9,27.8,27.9,27.1],"x":[29.7,29.8,30.6,30.4,30.1,30.6,31.1,31.8,32.9,32.9,32.7,30.3],"s":[124.1,113.9,182.1,142,120.7,165.2,192,223.2,258.1,263.3,220.1,138.9]},"2020":{"p":[152.8,65.1,232.2,667.9,1046.2,389.8,218.9,173.5,153.2,63.1,305.3,312.7],"t":[26.9,26.8,27.0,27.0,26.9,27.2,27.4,27.7,27.9,27.9,27.2,27.0],"x":[30.0,29.9,30.6,29.8,29.9,30.9,31.7,32.3,33.0,32.9,30.9,30.9],"s":[152.6,140.8,162.4,106.6,87.8,159,217.5,224.1,257.8,262,154.1,183.7]},"2021":{"p":[622.0,311.6,568.0,831.4,729.3,442.9,377.8,267.5,135.5,83.3,197.9,629.0],"t":[26.4,26.7,26.7,26.7,26.8,27.1,27.1,27.5,27.8,27.9,27.3,26.7],"x":[29.3,29.4,30.0,29.6,29.9,30.9,31.2,32.1,32.7,32.6,31.3,29.7],"s":[94.5,90.1,151.5,98.6,122,182.1,188.7,221.3,239.4,219.8,167.6,107.5]},"2022":{"p":[612.4,1031.3,1057.8,626.4,601.4,356.9,383.2,194.6,41.1,95.8,371.7,445.3],"t":[26.1,25.5,25.7,26.3,26.3,26.5,27.2,27.3,27.7,27.6,27.1,26.3],"x":[29.3,28.5,28.6,29.3,29.9,30.7,31.5,32.4,32.9,32.5,31.3,29.9],"s":[109.7,65.6,86.9,109.5,147.3,192.4,203.9,249.3,270.8,230.4,166.3,130.1]},"2023":{"p":[558.6,838.1,245.5,687.2,486.3,215.0,183.6,54.2,19.3,13.1,116.7,285.1],"t":[25.2,25.6,26.5,26.0,26.6,26.7,26.9,27.9,28.2,28.6,28.4,27.7],"x":[28.4,28.4,30.2,29.5,30.1,31.2,31.6,33.0,33.8,34.2,32.6,31.5],"s":[97.7,71.2,162.7,144.2,160,200.9,211.2,282.7,277.2,284.7,223.9,189.5]},"2024":{"p":[294.1,106.7,328.5,431.7,858.6,317.6,284.4,94.7,17.8,45.6,128.6,522.4],"t":[27.4,27.6,27.9,27.8,27.9,27.7,27.9,28.3,28.7,28.6,28.0,27.1],"x":[30.6,31.1,31.4,30.9,31.1,31.6,32.3,33.2,33.9,33.8,32.5,30.2],"s":[149.3,172.2,181.9,150.5,125.3,170.5,215.6,266.8,281.1,271.9,211.6,134.9]},"2025":{"p":[320.9,310.9,635.8,477.4,811.0,468.4,315.3,209.3,44.2,97.0,76.5,450.3],"t":[26.8,26.8,27.0,27.7,27.1,27.2,27.4,27.6,28.0,27.8,27.6,27.0],"x":[30.1,29.7,30.1,31.0,30.3,31.0,31.8,32.2,33.1,32.8,32.0,30.6],"s":[143.1,98.8,125.5,172.7,118,173.2,214,228.8,267.2,266.9,222.2,146.8]},"2026":{"p":[591.0,158.4,771.2,309.2,551.5,361.2,152.1,127.8,20.8,22.9,null,null],"t":[26.8,27.2,26.6,27.5,27.6,27.4,27.8,28.0,28.6,28.5,null,null],"x":[30.0,30.0,29.4,30.6,30.7,31.2,32.3,32.8,33.6,33.7,null,null],"s":[113.1,119.6,92.4,130,124.7,163.4,262.6,252.8,266,284,null,null]}}},"kou":{"nom":"Kourou-CSG","infoclimat":"81403","slug":"kourou","annees":{"2015":{"p":[249.8,190.8,418.2,131.7,559.0,456.4,164.7,60.5,7.4,8.6,85.6,160.9],"t":[26.7,26.7,26.7,27.2,26.6,26.6,26.7,26.9,27.6,27.5,27.9,27.3],"x":[29.2,29.3,29.1,29.7,29.1,29.7,30.3,30.8,32.0,32.4,31.9,29.9]},"2016":{"p":[54.5,274.1,263.0,571.2,305.0,376.2,123.4,41.6,94.3,7.4,6.2,355.1],"t":[27.0,27.0,27.4,27.4,27.4,26.6,26.8,27.4,27.3,27.5,27.6,26.8],"x":[29.8,29.3,29.7,30.0,30.2,29.9,30.6,31.5,31.6,32.2,32.2,29.8]},"2017":{"p":[402.5,263.3,296.3,342.7,704.3,336.6,119.7,9.8,17.6,36.6,139.3,619.4],"t":[26.1,26.6,26.9,27.4,26.5,26.7,26.8,27.4,28.1,27.6,27.4,26.1],"x":[28.6,29.3,29.3,29.7,29.3,30.1,30.7,31.6,32.5,31.9,31.1,28.9]},"2018":{"p":[108.8,242.1,242.0,571.5,428.2,367.6,312.6,60.6,14.6,12.6,254.4,209.5],"t":[26.5,26.0,27.1,26.9,26.9,26.5,26.5,27.0,27.6,27.6,27.6,26.9],"x":[29.1,28.7,29.5,29.4,29.3,29.7,30.0,31.1,32.2,32.5,31.0,29.2]},"2019":{"p":[115.1,92.3,34.7,220.3,441.5,586.3,151.3,140.4,1.4,26.9,85.4,397.1],"t":[27.0,27.2,27.5,27.5,27.2,27.0,26.9,27.1,27.8,27.7,28.0,27.2],"x":[29.4,29.7,30.1,30.2,29.9,30.2,30.9,31.2,32.4,32.5,32.3,29.9]},"2020":{"p":[94.5,55.5,156.2,693.8,685.4,343.5,116.9,61.8,90.1,43.3,384.6,293.2],"t":[27.1,27.2,27.4,27.3,27.2,26.9,27.3,27.6,27.6,27.9,27.1,26.9],"x":[29.8,29.8,30.2,29.8,29.9,30.1,31.3,31.8,32.0,32.5,30.6,30.1]},"2021":{"p":[356.9,184.7,478.5,863.8,683.3,362.3,390.0,150.0,172.3,127.0,203.7,457.4],"t":[26.8,27.1,26.7,26.9,26.9,26.9,27.1,27.3,27.6,27.8,27.5,26.9],"x":[29.3,29.4,29.2,29.5,29.6,30.3,30.8,31.3,31.7,31.8,30.8,29.6]},"2022":{"p":[381.6,597.6,624.8,457.9,479.5,389.2,134.2,226.5,7.0,155.9,257.5,474.6],"t":[26.2,26.5,26.6,26.9,27.2,26.7,27.2,27.4,27.7,27.5,27.2,26.7],"x":[28.9,29.0,28.9,29.5,30.1,30.1,30.9,31.6,32.0,31.7,30.7,29.6]},"2023":{"p":[748.6,588.0,88.0,399.0,370.2,132.3,125.4,40.6,18.0,2.2,42.8,178.2],"t":[26.1,26.2,27.3,27.1,27.5,27.5,27.5,27.9,28.5,29.0,28.9,27.9],"x":[28.7,28.7,29.9,29.8,30.2,31.2,31.4,32.2,33.4,33.8,32.6,31.3]},"2024":{"p":[160.0,53.2,143.4,315.6,803.3,185.0,241.0,54.0,28.5,35.1,52.0,363.6],"t":[28.0,28.2,28.4,28.1,27.6,27.6,27.7,27.8,28.2,28.2,28.2,27.1],"x":[30.6,31.0,31.4,30.7,30.3,31.1,31.4,32.1,32.5,32.8,32.2,29.9]},"2025":{"p":[332.3,258.2,351.6,358.5,711.4,473.5,127.3,37.3,6.9,46.5,83.1,296.9],"t":[26.9,27.1,27.2,27.6,27.0,27.0,27.4,27.4,27.9,27.8,27.7,27.1],"x":[29.6,29.6,29.7,30.3,29.8,30.2,31.3,31.5,32.6,32.6,31.5,30.4]},"2026":{"p":[382.0,42.3,531.2,332.0,422.1,308.0,113.7,15.9,25.3,7.2,null,null],"t":[26.9,27.6,26.6,27.4,27.7,27.1,27.5,28.0,28.5,28.6,null,null],"x":[29.6,29.9,29.0,29.9,30.3,30.4,31.4,32.3,32.8,33.4,null,null]}}},"slm":{"nom":"Saint-Laurent-du-Maroni","infoclimat":"81401","slug":"saint-laurent-du-maroni","annees":{"2015":{"p":[359.8,206.6,191.3,182.0,554.5,467.8,284.8,118.8,75.0,50.1,70.9,162.1],"t":[26.0,26.2,26.4,26.7,26.6,27.0,27.5,28.0,29.0,29.1,28.7,27.1],"x":[29.8,30.4,30.3,30.8,30.2,31.3,32.5,33.5,35.3,35.7,34.6,31.5]},"2016":{"p":[29.1,212.4,161.7,418.4,454.8,417.7,102.2,178.5,66.2,61.7,56.4,321.2],"t":[26.6,26.8,27.3,27.3,27.6,26.9,27.9,28.4,28.9,29.1,28.7,27.2],"x":[31.5,30.2,31.4,31.3,31.4,31.2,33.2,34.2,34.9,35.6,34.6,31.6]},"2017":{"p":[359.6,208.3,195.8,360.2,627.1,232.8,192.9,99.5,136.3,60.9,131.3,337.6],"t":[26.3,26.5,26.7,27.0,27.2,27.9,28.0,28.7,29.0,28.6,27.7,26.7],"x":[30.1,30.8,31.0,31.0,31.1,32.5,33.4,34.7,35.1,34.3,32.8,30.6]},"2018":{"p":[148.4,117.0,197.6,653.3,304.2,367.7,260.8,196.2,60.0,68.6,164.9,237.4],"t":[26.2,26.0,26.5,26.4,26.8,26.9,27.3,27.7,28.3,28.8,27.8,26.1],"x":[30.8,30.0,30.8,29.9,30.4,31.1,31.9,33.2,34.1,34.9,32.7,30.1]},"2019":{"p":[106.3,79.8,22.4,172.9,455.8,275.2,173.3,160.0,9.4,91.8,97.8,208.2],"t":[26.3,26.3,27.1,27.4,27.5,27.4,27.5,28.2,29.5,28.7,28.7,27.1],"x":[30.6,30.5,32.3,31.9,31.1,31.5,32.6,33.6,35.9,34.6,34.1,31.1]},"2020":{"p":[96.1,40.4,120.4,290.0,550.0,285.9,182.0,215.9,54.8,92.1,219.9,254.7],"t":[26.9,26.6,27.5,27.5,27.4,27.3,28.2,28.5,29.0,28.8,27.8,27.2],"x":[31.4,31.5,32.6,31.5,30.9,31.4,33.3,34.0,35.2,34.7,32.4,31.6]},"2021":{"p":[355.4,98.7,185.1,497.9,474.7,212.6,220.7,248.4,227.6,103.7,205.0,323.1],"t":[26.7,26.5,27.0,26.9,27.1,27.5,27.9,28.3,28.4,28.8,28.0,27.3],"x":[30.6,30.4,31.4,30.6,30.6,31.8,32.8,33.5,34.0,34.3,32.8,31.3]},"2022":{"p":[170.1,254.2,402.0,403.5,466.0,243.3,246.3,175.3,101.6,172.1,310.1,262.0],"t":[26.6,26.7,26.9,27.3,27.2,27.5,28.1,28.4,28.9,28.6,27.8,26.8],"x":[30.8,30.5,30.6,31.1,31.1,31.9,33.0,34.0,34.8,34.2,32.6,31.0]},"2023":{"p":[348.4,652.8,86.9,321.1,402.8,325.4,207.8,131.5,58.1,37.6,94.2,183.4],"t":[26.2,26.4,26.9,27.7,27.8,28.3,28.4,29.2,29.8,30.5,29.2,28.2],"x":[30.2,29.9,31.9,32.5,32.0,33.1,33.5,35.2,36.4,37.3,34.7,33.0]},"2024":{"p":[102.3,28.5,90.6,277.9,574.5,392.4,203.5,137.3,32.7,74.9,221.6,325.8],"t":[27.6,28.1,28.7,28.4,28.2,28.4,28.5,29.0,29.8,29.6,28.8,27.2],"x":[32.7,33.8,34.0,32.8,32.1,33.0,33.3,34.5,35.8,35.4,34.2,31.1]},"2025":{"p":[210.9,184.3,134.3,375.5,386.0,560.8,291.4,177.9,19.9,94.0,152.4,181.2],"t":[26.7,26.9,27.3,27.7,27.5,27.5,28.1,28.2,29.2,28.9,28.2,27.7],"x":[31.1,30.8,31.6,31.6,31.3,32.0,33.0,33.5,35.5,35.0,33.4,32.1]},"2026":{"p":[241.4,25.1,314.6,329.0,428.7,256.0,70.2,18.4,42.4,15.1,null,null],"t":[27.0,27.0,27.2,27.4,27.6,27.9,28.2,28.6,29.7,30.0,null,null],"x":[31.1,31.9,31.2,31.2,31.2,32.2,33.2,34.2,35.5,36.3,null,null]}}},"stg":{"nom":"Saint-Georges-de-l’Oyapock","infoclimat":"81408","slug":"saint-georges","annees":{"2015":{"p":[269.8,355.1,815.5,327.2,545.4,261.9,218.3,82.9,12.7,14.2,87.7,274.8],"t":[26.5,26.2,26.0,26.7,26.7,27.1,27.2,27.6,28.2,28.6,28.2,27.1],"x":[30.4,30.1,29.1,30.7,30.4,31.5,32.1,32.8,34.4,35.3,34.1,31.4]},"2016":{"p":[128.8,431.6,314.7,636.3,468.7,254.3,157.5,47.0,30.0,3.6,10.2,389.3],"t":[26.6,27.1,27.5,27.4,27.7,27.3,27.3,28.1,28.6,28.6,28.8,27.4],"x":[30.8,30.3,31.0,31.1,31.5,31.8,32.2,33.7,34.9,35.1,35.1,31.7]},"2017":{"p":[617.2,399.3,581.4,561.6,681.2,310.7,226.2,8.6,56.1,15.0,124.7,440.6],"t":[26.3,26.4,26.3,27.1,27.1,27.1,27.3,28.1,28.7,28.5,27.9,26.8],"x":[29.9,30.0,29.6,31.0,30.8,31.1,32.2,34.0,34.3,34.5,33.3,30.7]},"2018":{"p":[424.9,451.0,336.3,650.2,755.1,352.6,289.9,22.2,67.1,15.1,246.2,440.5],"t":[26.1,25.7,26.6,26.2,26.3,26.7,27.1,27.6,28.1,28.5,27.7,26.0],"x":[29.7,28.8,30.4,29.4,29.4,30.7,31.5,33.3,34.1,34.9,32.4,29.5]},"2019":{"p":[315.2,124.1,61.4,325.2,504.8,272.3,239.6,119.6,28.8,25.4,84.1,320.0],"t":[26.4,26.7,26.7,26.8,26.9,27.4,27.1,27.7,28.7,28.5,28.7,27.2],"x":[29.8,30.6,31.3,30.4,29.8,31.2,31.4,32.6,34.5,34.5,34.2,30.8]},"2020":{"p":[173.1,195.8,423.1,577.0,850.0,377.5,169.3,89.3,34.3,44.7,225.5,214.6],"t":[26.8,26.7,27.1,27.3,26.4,26.9,27.6,28.3,28.5,28.8,27.4,27.3],"x":[30.6,30.8,31.3,30.5,29.2,30.7,32.2,33.6,34.2,34.6,31.5,31.5]},"2021":{"p":[509.7,386.1,482.3,800.3,656.6,233.0,283.4,146.0,131.6,112.9,242.9,796.9],"t":[26.3,26.2,26.4,26.4,26.4,26.8,26.9,27.9,28.3,28.0,27.3,26.1],"x":[29.3,29.4,30.0,29.4,29.2,30.6,31.0,32.7,33.7,33.1,31.4,28.8]},"2022":{"p":[508.5,529.0,754.2,712.9,764.3,270.3,379.8,144.1,47.4,112.0,187.4,507.5],"t":[26.0,26.3,26.2,26.5,26.8,27.0,27.2,27.7,28.2,28.5,27.4,26.7],"x":[29.5,29.6,29.3,29.7,30.5,31.4,31.9,33.1,34.2,34.2,31.9,30.5]},"2023":{"p":[476.5,656.7,156.4,461.9,327.5,265.8,184.7,24.3,10.1,16.2,88.8,237.3],"t":[26.0,26.3,26.8,26.6,27.5,27.7,27.7,28.6,29.1,29.6,29.0,28.0],"x":[29.3,29.7,31.0,30.4,31.3,32.1,32.4,34.3,35.3,35.9,34.3,32.4]},"2024":{"p":[398.0,258.1,263.0,366.0,709.5,258.0,162.3,93.7,12.4,51.8,124.9,302.2],"t":[27.1,27.4,27.8,27.8,27.5,27.8,27.9,28.1,28.7,29.1,28.4,27.1],"x":[30.7,31.8,31.8,31.5,30.8,31.9,32.6,33.5,34.4,35.1,33.6,30.9]},"2025":{"p":[346.9,432.9,453.8,547.0,529.1,407.4,239.0,130.7,5.4,59.1,71.5,415.7],"t":[26.8,26.7,27.0,27.3,27.2,27.2,27.4,27.8,28.4,28.3,28.0,27.0],"x":[30.8,30.1,30.7,30.9,30.8,31.2,32.0,32.9,34.1,34.1,33.3,31.2]},"2026":{"p":[336.3,214.3,849.6,373.2,426.6,375.1,111.8,14.3,17.6,10.4,null,null],"t":[26.7,26.6,26.4,27.4,27.2,27.6,28.0,28.5,29.2,29.3,null,null],"x":[30.3,30.4,29.5,31.0,30.5,31.8,33.1,34.1,35.2,35.5,null,null]}}},"mar":{"nom":"Maripasoula","infoclimat":"81415","slug":"maripasoula","annees":{"2015":{"p":[281.6,277.5,472.9,290.6,447.6,377.5,208.1,119.7,11.2,5.5,87.3,173.2],"t":[27.3,27.0,26.9,27.2,27.4,27.8,27.7,27.9,28.6,29.2,28.9,27.7],"x":[31.7,31.4,31.0,31.7,31.6,32.5,32.7,32.9,34.8,35.9,34.8,32.4]},"2016":{"p":[55.1,266.7,270.1,457.5,270.9,283.2,181.0,151.1,67.5,46.5,69.8,210.3],"t":[27.5,27.5,28.0,28.1,28.1,27.6,27.8,28.3,28.7,28.7,28.8,27.7],"x":[32.3,31.6,32.3,32.3,32.5,32.3,32.9,34.0,34.6,34.9,34.6,32.3]},"2017":{"p":[277.3,320.0,340.9,251.1,330.0,320.0,180.0,53.7,103.3,96.8,95.6,241.4],"t":[26.8,27.0,27.2,27.6,27.8,27.7,27.7,28.6,28.6,28.4,28.4,27.4],"x":[31.1,31.4,31.6,31.9,32.2,32.3,32.9,34.5,34.5,34.2,33.9,31.9]},"2018":{"p":[235.0,178.6,195.2,421.0,407.4,291.0,293.2,107.5,44.3,71.7,140.5,153.7],"t":[26.8,26.6,27.3,27.3,27.3,27.3,27.5,27.7,28.5,28.9,28.2,26.9],"x":[31.4,31.1,31.6,31.6,31.4,31.7,32.3,33.6,34.3,35.3,33.4,31.3]},"2019":{"p":[164.6,72.1,22.8,246.3,383.0,291.0,257.2,124.9,48.8,133.8,105.9,273.0],"t":[27.0,27.2,27.8,27.7,27.9,28.2,27.8,28.0,29.1,28.8,28.9,28.0],"x":[31.4,31.7,33.0,32.4,32.2,33.0,33.0,33.6,35.5,34.9,34.7,32.8]},"2020":{"p":[91.3,96.6,65.0,285.0,300.0,230.5,142.7,237.3,21.1,126.7,267.5,392.7],"t":[27.5,27.3,28.2,27.8,28.0,27.9,27.9,28.4,28.7,28.8,28.0,27.8],"x":[32.5,32.4,33.7,32.1,32.3,32.5,33.1,33.6,34.7,34.8,32.9,32.7]},"2021":{"p":[401.1,159.4,271.2,447.0,498.7,388.8,389.6,83.1,86.4,101.5,153.2,300.8],"t":[27.1,26.8,27.3,27.2,27.4,27.7,27.6,28.1,28.2,28.7,28.3,27.0],"x":[31.3,31.0,31.9,31.3,31.5,32.5,32.6,33.2,33.9,34.3,33.4,30.9]},"2022":{"p":[128.5,303.2,486.2,290.0,296.4,304.3,316.0,180.2,29.5,103.7,339.9,264.0],"t":[26.9,27.0,26.9,27.4,27.6,27.3,27.7,28.0,28.6,28.8,27.9,27.3],"x":[31.3,31.1,30.8,31.4,31.8,31.6,32.3,33.3,34.4,34.4,32.8,31.7]},"2023":{"p":[316.0,400.1,180.3,242.5,401.5,225.6,109.4,113.4,19.6,18.8,99.7,237.6],"t":[26.5,26.8,27.3,27.6,28.3,28.2,27.9,28.8,29.1,29.9,29.7,28.6],"x":[30.6,30.6,31.9,31.9,32.6,32.9,32.8,34.3,35.4,36.6,35.5,33.5]},"2024":{"p":[147.9,70.4,124.2,252.2,479.7,231.2,176.7,110.5,46.3,11.3,140.4,195.0],"t":[27.8,28.3,28.8,28.6,28.6,28.2,28.3,28.8,29.4,29.9,29.3,28.0],"x":[32.3,33.2,33.6,33.0,32.8,32.6,33.1,34.2,35.3,36.2,35.1,32.6]},"2025":{"p":[155.0,265.6,297.3,361.1,300.0,293.1,145.3,144.0,56.1,87.6,64.5,182.1],"t":[27.5,27.1,27.5,27.7,27.6,27.1,27.6,27.6,28.5,28.8,29.0,27.9],"x":[32.1,31.1,31.7,31.8,31.4,31.1,32.2,32.3,34.2,34.9,34.8,32.6]},"2026":{"p":[207.5,78.9,266.2,295.7,318.6,340.0,97.8,28.3,15.9,30.3,null,null],"t":[27.5,27.3,27.4,27.9,28.0,27.8,28.5,28.9,30.0,30.0,null,null],"x":[32.0,31.8,31.6,32.2,32.2,32.5,33.9,34.7,36.4,36.6,null,null]}}}}};
let ENSO = {"version":1,"maj":"2026-11-25","source":"NOAA Climate Prediction Center (discussion ENSO du 12 nov. 2026 et probabilités de force RONI de nov. 2026) et IRI/CCSR (prévision de nov. 2026). Indice ONI de chaque saison passée : pic de l'hiver, valeurs arrondies.","prevision":{"emission":"2026-11","etat":"nino","libelle":"El Niño très fort","oni":2.5,"confiance":1.0,"horizon":"2027-05","texte":"El Niño continue de se renforcer : la NOAA (12 nov. 2026) donne 96 % de chances d'un épisode très fort (≥ +2,0 °C) en novembre-janvier et 79 % en décembre-février, puis un affaiblissement début 2027, El Niño restant probable jusqu'en mars-mai (80 %). L'IRI annonce El Niño à 100 % jusqu'en mars-mai 2027."},"saisons":{"2015-16":2.6,"2016-17":-0.7,"2017-18":-0.9,"2018-19":0.9,"2019-20":0.5,"2020-21":-1.3,"2021-22":-1.0,"2022-23":-1.0,"2023-24":2.0,"2024-25":-0.6,"2025-26":-0.6}};
const NY = 11, NM = 132;
const NORM = {
  cay:{p:[399.4,334.8,315.4,443.2,600.0,392.2,262.2,135.4,63.2,54.9,135.2,352.3],t:[26.4,26.4,26.7,26.9,26.8,26.8,26.8,27.2,27.4,27.5,27.2,26.7],
       s:[102.4,90.2,117.3,121.1,121.4,153.2,200.1,231.3,250.8,256.6,208.1,150.3]}, // s : heures de soleil par mois
  kou:{p:[319.5,251.6,246.4,405.6,489.0,382.2,165.1,82.3,28.0,41.5,124.7,273.6],t:[26.6,26.7,27.0,27.1,26.9,26.6,26.7,27.1,27.4,27.6,27.4,26.9]},
  stg:{p:[394.3,390.0,375.9,471.5,545.9,331.2,207.7,101.5,41.1,44.3,114.7,294.3],t:[26.1,26.2,26.4,26.6,26.7,26.7,26.8,27.4,27.8,28.0,27.6,26.8]},
  mar:{p:[223.1,235.3,238.7,284.7,354.0,280.8,204.8,159.7,58.1,69.8,111.9,194.7],t:[26.8,26.8,27.1,27.4,27.4,27.3,27.3,27.6,27.9,28.2,28.1,27.4]},
  slm:{p:[260,180,190,240,367,330,250,170,110,106,160,250],t:null}
};
let CARBU = {"version":1,"source":"Prix maximums de vente au détail en Guyane, fixés chaque mois par arrêté préfectoral (relevés via France-Guyane, Péyi Guyane, Kiprix, Karibinfo et ETV). Les stations vendent en pratique à ce prix.","maj":"2026-11-25","unite":"EUR/L","mois":{"2021-01":{"essence":1.5,"gazole":1.33},"2022-06":{"essence":2.06,"gazole":1.91},"2022-07":{"essence":2.1,"gazole":2.07},"2022-12":{"essence":1.84,"gazole":1.96},"2023-01":{"essence":1.73,"gazole":1.85},"2023-12":{"essence":1.87,"gazole":1.83},"2024-01":{"essence":1.8,"gazole":1.75},"2024-08":{"essence":1.98,"gazole":1.83},"2024-09":{"essence":1.96,"gazole":1.77},"2024-10":{"essence":1.9,"gazole":1.76},"2024-11":{"essence":1.9,"gazole":1.75},"2025-01":{"essence":1.88,"gazole":1.78},"2025-06":{"essence":1.95,"gazole":1.75},"2025-07":{"essence":1.95,"gazole":1.81},"2026-01":{"essence":1.76,"gazole":1.65},"2026-02":{"essence":1.79,"gazole":1.72},"2026-03":{"essence":1.81,"gazole":1.75},"2026-04":{"essence":1.98,"gazole":1.99},"2026-05":{"essence":2.08,"gazole":2.19},"2026-06":{"essence":2.12,"gazole":2.19},"2026-07":{"essence":2.12,"gazole":2.19},"2026-08":{"essence":2.03,"gazole":2.02},"2026-09":{"essence":2.02,"gazole":2.18},"2026-10":{"essence":2.21,"gazole":2.37},"2026-11":{"essence":2.26,"gazole":2.33}}};

/* ---------- Réseau routier (km par la route, grands axes) ---------- */
const NODES = [
  {id:'cayenne',nom:'Cayenne',lat:4.9372,lon:-52.3260,zone:'cayenne'},{id:'remire',nom:'Rémire-Montjoly',lat:4.9160,lon:-52.2760,zone:'cayenne'},{id:'matoury',nom:'Matoury',lat:4.8470,lon:-52.3310,zone:'cayenne'},
  {id:'tonate',nom:'Macouria (Tonate)',lat:4.9550,lon:-52.4750,zone:'macouria'},{id:'montsinery',nom:'Montsinéry',lat:4.8950,lon:-52.4990,zone:'macouria'},{id:'tonnegrande',nom:'Tonnegrande',lat:4.8330,lon:-52.4630,zone:'macouria'},
  {id:'kourou',nom:'Kourou',lat:5.1600,lon:-52.6500,zone:'kourou'},{id:'sinnamary',nom:'Sinnamary',lat:5.3780,lon:-52.9580,zone:'kourou'},{id:'iracoubo',nom:'Iracoubo',lat:5.4810,lon:-53.2050,zone:'kourou'},
  {id:'slm',nom:'Saint-Laurent-du-Maroni',lat:5.4980,lon:-54.0280,zone:'ouest'},{id:'javouhey',nom:'Javouhey',lat:5.6280,lon:-53.8700,zone:'ouest'},{id:'mana',nom:'Mana',lat:5.6600,lon:-53.7800,zone:'ouest'},{id:'awala',nom:'Awala-Yalimapo',lat:5.7400,lon:-53.9300,zone:'ouest'},{id:'apatou',nom:'Apatou',lat:5.1560,lon:-54.3440,zone:'ouest'},
  {id:'roura',nom:'Roura',lat:4.7300,lon:-52.3300,zone:'cacao'},{id:'cacao',nom:'Cacao',lat:4.5720,lon:-52.4680,zone:'cacao'},{id:'kaw',nom:'Kaw',lat:4.4830,lon:-52.0330,zone:'cacao'},
  {id:'regina',nom:'Régina',lat:4.3130,lon:-52.1330,zone:'est'},{id:'stgeorges',nom:'Saint-Georges-de-l\u2019Oyapock',lat:3.8910,lon:-51.8040,zone:'est'},
  {id:'maripasoula',nom:'Maripasoula',lat:3.6400,lon:-54.0280,zone:'fleuve',fret:true},{id:'papaichton',nom:'Papaïchton',lat:3.8000,lon:-54.1500,zone:'fleuve',fret:true},{id:'grandsanti',nom:'Grand-Santi',lat:4.2500,lon:-54.3800,zone:'fleuve',fret:true},{id:'saul',nom:'Saül',lat:3.6200,lon:-53.2100,zone:'fleuve',fret:true}
];
const EDGES = [['cayenne','remire',8],['cayenne','matoury',11],['remire','matoury',13],['cayenne','tonate',21],['matoury','tonate',19],['tonate','montsinery',13],['montsinery','tonnegrande',16],['tonnegrande','matoury',20],
  ['tonate','kourou',40],['kourou','sinnamary',55],['sinnamary','iracoubo',31],['iracoubo','slm',102],['slm','javouhey',34],['javouhey','mana',14],['mana','awala',20],['slm','apatou',50],
  ['matoury','roura',17],['roura','cacao',45],['roura','kaw',55],['matoury','regina',100],['regina','stgeorges',85]];
const MARKET_NODE = {cayenne:'cayenne', remire:'remire', matoury:'matoury', kourou:'kourou', stlaurent:'slm'};
const NODE = Object.fromEntries(NODES.map(n=>[n.id,n]));
const ADJ = {}; EDGES.forEach(([a,b,km])=>{ (ADJ[a]=ADJ[a]||[]).push([b,km]); (ADJ[b]=ADJ[b]||[]).push([a,km]); });
const DIST = {};
for (const n of NODES) if (ADJ[n.id]){ const d = {[n.id]:0}, done = new Set(); for(;;){ let u = null; for (const k in d) if (!done.has(k) && (u===null || d[k]<d[u])) u = k; if (u===null) break; done.add(u); for (const [v,km] of ADJ[u]) if (d[v]==null || d[u]+km < d[v]) d[v] = d[u]+km; } DIST[n.id] = d; }

const STN = {cay:'Cayenne-Rochambeau', kou:'Kourou-CSG', slm:'Saint-Laurent-du-Maroni', stg:'Saint-Georges-de-l’Oyapock', mar:'Maripasoula'};
const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];

const ZONES = [
  {id:'cayenne', nom:'Île de Cayenne', communes:'Cayenne, Rémire-Montjoly, Matoury', st:['cay'], dist:{cayenne:5,remire:8,matoury:10,kourou:60,stlaurent:255}, local:0.85},
  {id:'macouria', nom:'Macouria et Montsinéry', communes:'Macouria, Tonate, Montsinéry-Tonnegrande', st:['cay','kou'], dist:{cayenne:25,remire:32,matoury:25,kourou:38,stlaurent:225}, local:0.80},
  {id:'kourou', nom:'Kourou et Sinnamary', communes:'Kourou, Sinnamary, Iracoubo', st:['kou'], dist:{cayenne:62,remire:68,matoury:58,kourou:6,stlaurent:195}, local:0.82},
  {id:'ouest', nom:'Ouest (Saint-Laurent, Mana)', communes:'Saint-Laurent-du-Maroni, Mana, Javouhey, Apatou', st:['slm'], dist:{cayenne:252,remire:258,matoury:246,kourou:192,stlaurent:15}, local:0.75},
  {id:'cacao', nom:'Cacao et Roura', communes:'Cacao, Roura, Dégrad-des-Cannes', st:['cay','stg'], dist:{cayenne:72,remire:75,matoury:62,kourou:125,stlaurent:315}, local:0.75},
  {id:'est', nom:'Est (Régina, Saint-Georges)', communes:'Régina, Saint-Georges-de-l’Oyapock', st:['stg'], dist:{cayenne:150,remire:155,matoury:140,kourou:210,stlaurent:400}, local:0.80},
  {id:'fleuve', nom:'Fleuve (Maripasoula)', communes:'Maripasoula, Papaïchton, Grand-Santi', st:['mar'], dist:null, fret:1.6, local:1.10}
];

const MARCHES = [
  {id:'cayenne', nom:'Cayenne', mult:1.00, amp:1.00},
  {id:'remire', nom:'Rémire-Montjoly', mult:1.00, amp:1.00},
  {id:'matoury', nom:'Matoury', mult:1.00, amp:1.00},
  {id:'kourou', nom:'Kourou', mult:1.00, amp:1.00},
  {id:'stlaurent', nom:'Saint-Laurent-du-Maroni', mult:0.88, amp:0.75},
  {id:'local', nom:'Bord de champ (vente directe)', mult:1.00, amp:0.90, local:true}
];
const CATS = {feuille:{nom:'Légumes-feuilles', court:'feuilles'}, fruit:{nom:'Légumes-fruits', court:'fruits'}, courge:{nom:'Courges, haricots, maïs', court:'courges, maïs'}, racine:{nom:'Racines et tubercules', court:'racines'}, verger:{nom:'Fruits et cultures pérennes', court:'fruits'}};

/* cycle = jours de la plantation à la 1re récolte en bonnes conditions ; recS = semaines de récolte ; rdt kg/m² ; prix €/kg moyen annuel à Cayenne ;
   cout €/m² (intrants + main-d'œuvre) ; anim = part de la récolte perdue (animaux, ravageurs) en pression moyenne ; pluieMax mm/mois toléré ; besoin mm/mois ;
   sP/sS/sH sensibilité pluie/sécheresse/humidité ; tmin-tmax plage idéale ; tcrit T° max critique ; amp amplitude saisonnière des prix */
const CULTURES = [
  {id:'laitue',nom:'Laitue',cat:'feuille',lune:'haut',cycle:45,recS:2,rdt:2.5,prix:6.5,cout:3.0,anim:.08,nuis:'limaces, chenilles, fourmis-manioc',pluieMax:200,besoin:120,sP:.8,sS:.9,sH:.6,tmin:20,tmax:27,tcrit:31,amp:1.2,paques:false,abri:true},
  {id:'chou_chinois',nom:'Chou chinois',cat:'feuille',lune:'haut',cycle:40,recS:2,rdt:3.0,prix:4.5,cout:2.2,anim:.12,nuis:'chenilles, altises, fourmis-manioc',pluieMax:220,besoin:120,sP:.6,sS:.8,sH:.5,tmin:20,tmax:28,tcrit:32,amp:1.0,paques:false,abri:true},
  {id:'packchoi',nom:'Pak-choï',cat:'feuille',lune:'haut',cycle:35,recS:2,rdt:2.5,prix:4.2,cout:.9,anim:.12,nuis:'chenilles, altises, fourmis-manioc',pluieMax:220,besoin:120,sP:.6,sS:.8,sH:.5,tmin:20,tmax:28,tcrit:32,amp:1.0,paques:false,abri:true},
  {id:'chou',nom:'Chou pommé',cat:'feuille',lune:'haut',cycle:90,recS:3,rdt:3.5,prix:3.5,cout:2.5,anim:.15,nuis:'teigne et chenilles du chou, pucerons',pluieMax:220,besoin:120,sP:.7,sS:.7,sH:.6,tmin:18,tmax:27,tcrit:32,amp:1.0,paques:true,abri:true},
  {id:'bredes',nom:'Bredes (épinard pays)',cat:'feuille',lune:'haut',cycle:30,recS:4,rdt:2.5,prix:5.0,cout:1.8,anim:.08,nuis:'chenilles, criquets',pluieMax:350,besoin:120,sP:.4,sS:.7,sH:.3,tmin:22,tmax:32,tcrit:35,amp:.7,paques:true,abri:false},
  {id:'cive',nom:'Cive',cat:'feuille',lune:'haut',cycle:75,recS:6,rdt:2.5,prix:9.0,cout:2.5,anim:.05,nuis:'thrips, fourmis-manioc',pluieMax:280,besoin:110,sP:.5,sS:.6,sH:.4,tmin:20,tmax:30,tcrit:34,amp:1.0,paques:false,abri:true},
  {id:'persil',nom:'Persil',cat:'feuille',lune:'haut',cycle:70,recS:8,rdt:1.5,prix:12.0,cout:2.5,anim:.06,nuis:'chenilles, fourmis-manioc',pluieMax:250,besoin:110,sP:.6,sS:.7,sH:.5,tmin:18,tmax:28,tcrit:32,amp:1.0,paques:false,abri:true},
  {id:'tomate',nom:'Tomate',cat:'fruit',lune:'haut',cycle:110,recS:6,rdt:5.0,prix:5.5,cout:6.0,anim:.12,nuis:'oiseaux, rongeurs, mouches des fruits, noctuelles',pluieMax:180,besoin:130,sP:1.0,sS:.8,sH:.9,tmin:20,tmax:27,tcrit:32,amp:1.35,paques:false,abri:true},
  {id:'concombre',nom:'Concombre salade',cat:'fruit',lune:'haut',cycle:50,recS:4,rdt:4.0,prix:3.2,cout:3.0,anim:.12,nuis:'chrysomèles, rongeurs, pucerons',pluieMax:250,besoin:130,sP:.7,sS:.8,sH:.7,tmin:22,tmax:30,tcrit:34,amp:1.1,paques:true,abri:true},
  {id:'concombre_long',nom:'Concombre long',cat:'fruit',lune:'haut',cycle:55,recS:4,rdt:4.0,prix:2.5,cout:1.3,anim:.12,nuis:'chrysomèles, mouches des fruits, pucerons',pluieMax:250,besoin:130,sP:.7,sS:.8,sH:.7,tmin:22,tmax:30,tcrit:34,amp:1.1,paques:true,abri:true},
  {id:'concombre_piquant',nom:'Concombre piquant',cat:'fruit',lune:'haut',cycle:60,recS:6,rdt:2.5,prix:4.5,cout:.8,anim:.10,nuis:'chrysomèles, mouches des fruits',pluieMax:300,besoin:120,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:1.0,paques:true,abri:false},
  {id:'concombre_torchon',nom:'Concombre torchon (papangaye)',cat:'fruit',lune:'haut',cycle:70,recS:8,rdt:3.0,prix:3.0,cout:.8,anim:.10,nuis:'chrysomèles, mouches des fruits',pluieMax:300,besoin:120,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:.9,paques:true,abri:false},
  {id:'sorossi',nom:'Sorossi (margose)',cat:'fruit',lune:'haut',cycle:60,recS:10,rdt:2.0,prix:4.5,cout:.8,anim:.10,nuis:'mouches des fruits, chrysomèles',pluieMax:300,besoin:120,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:.8,paques:true,abri:false},
  {id:'poivron',nom:'Poivron',cat:'fruit',lune:'haut',cycle:120,recS:8,rdt:2.5,prix:6.5,cout:4.5,anim:.10,nuis:'oiseaux, mouches des fruits, acariens',pluieMax:200,besoin:130,sP:.8,sS:.7,sH:.7,tmin:21,tmax:29,tcrit:33,amp:1.2,paques:false,abri:true},
  {id:'aubergine',nom:'Aubergine',cat:'fruit',lune:'haut',cycle:100,recS:10,rdt:4.0,prix:4.0,cout:3.5,anim:.10,nuis:'chenilles foreuses, acariens',pluieMax:300,besoin:130,sP:.5,sS:.6,sH:.5,tmin:22,tmax:32,tcrit:35,amp:.9,paques:true,abri:true},
  {id:'gombo',nom:'Gombo',cat:'fruit',lune:'haut',cycle:55,recS:10,rdt:1.8,prix:7.0,cout:2.5,anim:.08,nuis:'pucerons, punaises',pluieMax:350,besoin:120,sP:.3,sS:.5,sH:.3,tmin:24,tmax:33,tcrit:36,amp:.8,paques:false,abri:false},
  {id:'oseille',nom:'Oseille de Guinée',cat:'fruit',lune:'haut',cycle:120,recS:6,rdt:.8,prix:5.0,cout:.4,anim:.06,nuis:'cochenilles, chenilles',pluieMax:300,besoin:110,sP:.5,sS:.4,sH:.5,tmin:22,tmax:33,tcrit:36,amp:1.3,paques:false,abri:false},
  {id:'piment',nom:'Piment fort',cat:'fruit',lune:'haut',cycle:110,recS:16,rdt:1.2,prix:12.0,cout:3.5,anim:.08,nuis:'oiseaux, mouches des fruits',pluieMax:250,besoin:120,sP:.6,sS:.6,sH:.6,tmin:22,tmax:30,tcrit:34,amp:.9,paques:false,abri:true},
  {id:'piment_veg',nom:'Piment végétarien',cat:'fruit',lune:'haut',cycle:100,recS:16,rdt:1.5,prix:10.0,cout:1.3,anim:.08,nuis:'oiseaux, mouches des fruits, thrips',pluieMax:250,besoin:120,sP:.6,sS:.6,sH:.6,tmin:22,tmax:30,tcrit:34,amp:.9,paques:false,abri:true},
  {id:'giraumon',nom:'Giraumon',cat:'courge',lune:'haut',cycle:100,recS:3,rdt:2.5,prix:2.8,cout:1.2,anim:.12,nuis:'rongeurs, agoutis, chrysomèles',pluieMax:280,besoin:110,sP:.6,sS:.5,sH:.6,tmin:22,tmax:30,tcrit:34,amp:.5,paques:false,abri:false},
  {id:'courgette',nom:'Courgette',cat:'courge',lune:'haut',cycle:50,recS:5,rdt:3.5,prix:5.0,cout:1.1,anim:.12,nuis:'mouches des fruits, chrysomèles, oïdium',pluieMax:200,besoin:120,sP:.8,sS:.7,sH:.8,tmin:20,tmax:30,tcrit:34,amp:1.1,paques:true,abri:true},
  {id:'christophine',nom:'Christophine',cat:'courge',lune:'haut',cycle:110,recS:26,rdt:4.0,prix:4.0,cout:1.0,anim:.08,nuis:'pucerons, mouches des fruits, rongeurs',pluieMax:300,besoin:120,sP:.5,sS:.7,sH:.6,tmin:18,tmax:28,tcrit:32,amp:.8,paques:true,abri:false},
  {id:'pasteque',nom:'Pastèque',cat:'courge',lune:'haut',cycle:80,recS:3,rdt:3.5,prix:2.0,cout:1.4,anim:.15,nuis:'rongeurs, agoutis, pakiras',pluieMax:180,besoin:120,sP:.9,sS:.5,sH:.7,tmin:22,tmax:32,tcrit:36,amp:1.0,paques:false,abri:false},
  {id:'melon',nom:'Melon',cat:'courge',lune:'haut',cycle:75,recS:3,rdt:2.0,prix:4.0,cout:2.0,anim:.15,nuis:'rongeurs, agoutis, mouches des fruits',pluieMax:160,besoin:120,sP:1.0,sS:.5,sH:.9,tmin:22,tmax:32,tcrit:36,amp:1.1,paques:false,abri:true},
  {id:'haricot',nom:'Haricot kilomètre (chinois)',cat:'courge',lune:'haut',cycle:60,recS:6,rdt:2.0,prix:6.0,cout:2.5,anim:.10,nuis:'pucerons, chenilles, oiseaux',pluieMax:300,besoin:120,sP:.4,sS:.6,sH:.4,tmin:22,tmax:32,tcrit:35,amp:.9,paques:true,abri:false},
  {id:'haricot_vert',nom:'Haricot vert',cat:'courge',lune:'haut',cycle:55,recS:3,rdt:1.2,prix:6.0,cout:.8,anim:.10,nuis:'pucerons, chrysomèles, mouches blanches',pluieMax:220,besoin:110,sP:.7,sS:.6,sH:.7,tmin:18,tmax:28,tcrit:32,amp:1.0,paques:true,abri:true},
  {id:'mais',nom:'Maïs doux',cat:'courge',lune:'haut',cycle:80,recS:2,rdt:1.2,prix:3.0,cout:1.0,anim:.25,nuis:'oiseaux, rongeurs, agoutis',pluieMax:350,besoin:120,sP:.3,sS:.6,sH:.3,tmin:22,tmax:32,tcrit:36,amp:.6,paques:false,abri:false},
  {id:'patate',nom:'Patate douce',cat:'racine',lune:'bas',cycle:120,recS:4,rdt:2.0,prix:3.2,cout:1.0,anim:.15,nuis:'charançon de la patate, rongeurs, pakiras',pluieMax:350,besoin:100,sP:.4,sS:.4,sH:.1,tmin:22,tmax:32,tcrit:36,amp:.4,paques:false,abri:false},
  {id:'navet',nom:'Navet',cat:'racine',lune:'bas',cycle:50,recS:2,rdt:2.5,prix:2.5,cout:.7,anim:.10,nuis:'chenilles, altises, pucerons',pluieMax:220,besoin:110,sP:.7,sS:.7,sH:.5,tmin:18,tmax:28,tcrit:32,amp:.9,paques:false,abri:true},
  {id:'radis',nom:'Radis',cat:'racine',lune:'bas',cycle:30,recS:1,rdt:2.5,prix:3.5,cout:.6,anim:.08,nuis:'altises, chenilles',pluieMax:200,besoin:110,sP:.7,sS:.8,sH:.4,tmin:18,tmax:28,tcrit:32,amp:.8,paques:false,abri:true},
  {id:'dachine',nom:'Dachine',cat:'racine',lune:'bas',cycle:240,recS:6,rdt:2.0,prix:3.8,cout:1.5,anim:.12,nuis:'agoutis, pakiras, cochons-bois',pluieMax:800,besoin:170,sP:0,sS:.8,sH:.1,tmin:22,tmax:32,tcrit:36,amp:.4,paques:false,abri:false},
  {id:'tayove',nom:'Tayove (chou caraïbe)',cat:'racine',lune:'bas',cycle:300,recS:6,rdt:2.0,prix:4.0,cout:.7,anim:.10,nuis:'agoutis, pakiras, cochenilles',pluieMax:600,besoin:150,sP:.1,sS:.7,sH:.1,tmin:22,tmax:32,tcrit:36,amp:.4,paques:false,abri:false},
  {id:'igname',nom:'Igname blanche',cat:'racine',lune:'bas',cycle:270,recS:6,rdt:2.5,prix:4.0,cout:2.0,anim:.12,nuis:'agoutis, cochons-bois, cochenilles',pluieMax:450,besoin:110,sP:.3,sS:.4,sH:.2,tmin:22,tmax:32,tcrit:36,amp:.5,paques:false,abri:false},
  {id:'igname_jaune',nom:'Igname jaune',cat:'racine',lune:'bas',cycle:300,recS:6,rdt:2.0,prix:7.5,cout:1.0,anim:.12,nuis:'agoutis, cochons-bois, cochenilles',pluieMax:450,besoin:110,sP:.3,sS:.4,sH:.2,tmin:22,tmax:32,tcrit:36,amp:.5,paques:false,abri:false},
  {id:'igname_violet',nom:'Igname violette',cat:'racine',lune:'bas',cycle:270,recS:6,rdt:2.5,prix:5.0,cout:1.0,anim:.12,nuis:'agoutis, cochons-bois, cochenilles',pluieMax:450,besoin:110,sP:.3,sS:.4,sH:.2,tmin:22,tmax:32,tcrit:36,amp:.5,paques:false,abri:false},
  {id:'manioc',nom:'Manioc (racines fraîches)',cat:'racine',lune:'bas',cycle:300,recS:8,rdt:2.5,prix:1.8,cout:.8,anim:.12,nuis:'agoutis, pakiras, cochons-bois, fourmis-manioc',pluieMax:450,besoin:90,sP:.3,sS:.2,sH:.1,tmin:22,tmax:33,tcrit:37,amp:.3,paques:false,abri:false},
  {id:'gingembre',nom:'Gingembre',cat:'racine',lune:'bas',cycle:270,recS:6,rdt:1.5,prix:7.0,cout:3.0,anim:.05,nuis:'rongeurs, nématodes',pluieMax:400,besoin:120,sP:.4,sS:.6,sH:.3,tmin:22,tmax:30,tcrit:34,amp:.5,paques:false,abri:false}
];
/* Intrants hors main-d'œuvre (cout, €/m², prix 2026), dont semences ou plants (pl), heures de travail pour 100 m² et par culture hors vente (h), famille botanique (fam) */
const EXTRA = {laitue:{fam:'asteracees',cout:1.2,pl:.6,h:18}, chou_chinois:{fam:'brassicacees',cout:.9,pl:.4,h:14}, chou:{fam:'brassicacees',cout:1.0,pl:.5,h:16}, bredes:{fam:'amaranthacees',cout:.6,pl:.2,h:14},
  cive:{fam:'alliacees',cout:1.0,pl:.5,h:22}, persil:{fam:'apiacees',cout:.9,pl:.3,h:20}, tomate:{fam:'solanacees',cout:2.5,pl:1.2,h:45}, concombre:{fam:'cucurbitacees',cout:1.3,pl:.5,h:25},
  poivron:{fam:'solanacees',cout:1.8,pl:.9,h:35}, aubergine:{fam:'solanacees',cout:1.5,pl:.7,h:30}, gombo:{fam:'malvacees',cout:.8,pl:.2,h:30}, piment:{fam:'solanacees',cout:1.3,pl:.6,h:40},
  giraumon:{fam:'cucurbitacees',cout:.5,pl:.1,h:8}, pasteque:{fam:'cucurbitacees',cout:.7,pl:.2,h:10}, melon:{fam:'cucurbitacees',cout:1.0,pl:.4,h:14}, haricot:{fam:'fabacees',cout:.9,pl:.3,h:28},
  mais:{fam:'poacees',cout:.4,pl:.15,h:6}, patate:{fam:'convolvulacees',cout:.5,pl:.2,h:10}, dachine:{fam:'aracees',cout:.7,pl:.4,h:12}, igname:{fam:'dioscoreacees',cout:1.0,pl:.6,h:15},
  manioc:{fam:'euphorbiacees',cout:.3,pl:.1,h:8}, gingembre:{fam:'zingiberacees',cout:1.8,pl:1.2,h:20},
  packchoi:{fam:'brassicacees',cout:.9,pl:.4,h:14}, concombre_long:{fam:'cucurbitacees',cout:1.3,pl:.5,h:25}, concombre_piquant:{fam:'cucurbitacees',cout:.8,pl:.2,h:22},
  concombre_torchon:{fam:'cucurbitacees',cout:.8,pl:.2,h:24}, sorossi:{fam:'cucurbitacees',cout:.8,pl:.2,h:26}, oseille:{fam:'malvacees',cout:.4,pl:.1,h:25},
  piment_veg:{fam:'solanacees',cout:1.3,pl:.6,h:40}, courgette:{fam:'cucurbitacees',cout:1.1,pl:.4,h:22}, christophine:{fam:'cucurbitacees',cout:1.0,pl:.3,h:30},
  haricot_vert:{fam:'fabacees',cout:.8,pl:.4,h:35}, navet:{fam:'brassicacees',cout:.7,pl:.2,h:14}, radis:{fam:'brassicacees',cout:.6,pl:.2,h:16},
  tayove:{fam:'aracees',cout:.7,pl:.4,h:12}, igname_jaune:{fam:'dioscoreacees',cout:1.0,pl:.6,h:15}, igname_violet:{fam:'dioscoreacees',cout:1.0,pl:.6,h:15}};
CULTURES.forEach(c=>Object.assign(c, EXTRA[c.id]));
/* Lumière : heures de soleil par mois au-dessous desquelles le rendement baisse (sol) et force de la baisse (sL).
   Légumes-fruits et courges : plein soleil ; légumes-feuilles : se contentent de moins ; dachine et gingembre supportent l'ombre. */
const SOLEIL = {laitue:[110,.15], chou_chinois:[120,.2], chou:[130,.25], bredes:[120,.2], cive:[130,.25], persil:[110,.15],
  tomate:[180,.5], concombre:[160,.4], poivron:[170,.45], aubergine:[160,.4], gombo:[150,.3], piment:[160,.4],
  giraumon:[160,.4], pasteque:[190,.55], melon:[190,.6], haricot:[150,.35], mais:[180,.45],
  patate:[150,.35], dachine:[100,.1], igname:[130,.25], manioc:[150,.3], gingembre:[90,.1],
  packchoi:[120,.2], concombre_long:[160,.4], concombre_piquant:[150,.35], concombre_torchon:[160,.4], sorossi:[150,.35], oseille:[160,.35], piment_veg:[160,.4],
  courgette:[170,.45], christophine:[140,.3], haricot_vert:[150,.35], navet:[120,.2], radis:[110,.15], tayove:[110,.15], igname_jaune:[130,.25], igname_violet:[130,.25]};
CULTURES.forEach(c=>{ const v = SOLEIL[c.id] || [150,.3]; c.sol = v[0]; c.sL = v[1]; });
/* Densité de plantation : écartement entre rangs (r) et sur le rang (p) en cm, plants par m² (n), unité, source.
   F = fiches « Protection intégrée » FREDON / BSV Guyane ; G = référentiel technico-économique CGER Guyane ; P = fiche DAG Polynésie ; R = repère agronomique courant */
const DENS = {laitue:{r:25,p:25,n:16,u:'plants',src:'G'}, chou_chinois:{r:30,p:30,n:11,u:'plants',src:'R'}, chou:{r:65,p:50,n:3,u:'plants',src:'F'},
  bredes:{r:25,p:10,n:40,u:'plants',src:'R'}, cive:{r:20,p:20,n:25,u:'touffes',src:'R'}, persil:{r:25,p:15,n:27,u:'plants',src:'R'},
  tomate:{r:100,p:45,n:2.2,u:'plants tuteurés',src:'F'}, concombre:{r:150,p:40,n:1.7,u:'plants palissés',src:'F'}, poivron:{r:100,p:40,n:2.5,u:'plants',src:'G'},
  aubergine:{r:120,p:60,n:1.4,u:'plants',src:'F'}, gombo:{r:100,p:40,n:2.5,u:'plants',src:'R'}, piment:{r:100,p:50,n:2,u:'plants',src:'F'},
  giraumon:{r:200,p:150,n:.33,u:'plants',src:'R'}, pasteque:{r:150,p:100,n:.67,u:'plants',src:'P'}, melon:{r:140,p:100,n:.7,u:'plants',src:'P'},
  haricot:{r:100,p:30,n:6.7,u:'plants ramés (2 par trou)',src:'R'}, mais:{r:80,p:25,n:5,u:'plants',src:'R'},
  patate:{r:100,p:30,n:3.3,u:'boutures',src:'R'}, dachine:{r:100,p:60,n:1.7,u:'plants',src:'R'}, igname:{r:100,p:80,n:1.25,u:'semenceaux',src:'R'},
  manioc:{r:100,p:100,n:1,u:'boutures',src:'R'}, gingembre:{r:40,p:25,n:10,u:'morceaux de rhizome',src:'R'},
  packchoi:{r:30,p:25,n:13,u:'plants',src:'R'}, concombre_long:{r:150,p:40,n:1.7,u:'plants palissés',src:'R'}, concombre_piquant:{r:150,p:50,n:1.3,u:'plants',src:'R'},
  concombre_torchon:{r:200,p:60,n:.8,u:'pieds sur treille',src:'R'}, sorossi:{r:150,p:60,n:1.1,u:'pieds palissés',src:'R'}, oseille:{r:100,p:60,n:1.7,u:'plants',src:'R'},
  piment_veg:{r:100,p:50,n:2,u:'plants',src:'R'}, courgette:{r:100,p:80,n:1.25,u:'plants',src:'R'}, christophine:{r:300,p:200,n:.17,u:'pieds sur treille',src:'R'},
  haricot_vert:{r:50,p:10,n:20,u:'graines',src:'R'}, navet:{r:30,p:10,n:33,u:'plants',src:'R'}, radis:{r:20,p:5,n:100,u:'graines',src:'R'},
  tayove:{r:100,p:60,n:1.7,u:'plants',src:'R'}, igname_jaune:{r:100,p:80,n:1.25,u:'semenceaux',src:'R'}, igname_violet:{r:100,p:80,n:1.25,u:'semenceaux',src:'R'}};
const DENS_SRC = {F:'fiche FREDON Guyane', G:'référentiel CGER Guyane', P:'fiche DAG Polynésie', R:'repère agronomique courant'};
const nfD = v => (Math.abs(v - Math.round(v)) < 1e-9 ? nf0 : nf1).format(v);
const ecart = c => { const d = DENS[c.id]; return d ? `${d.r} cm entre les rangs × ${d.p} cm sur le rang` : ''; };
const nbPl = (c, m2) => { const d = DENS[c.id]; return d ? Math.round(d.n*m2) : 0; };
const densTxt = (c, m2) => { const d = DENS[c.id]; if (!d) return ''; const n = nbPl(c, m2);
  return `${ecart(c)}, soit ${nfD(d.n)} ${d.u} par m² : environ ${nf0.format(n)} pour ${nf0.format(m2)} m² (prévoir ${nf0.format(Math.ceil(n*1.1/10)*10)} avec 10 % de réserve)`; };
const FAM = {asteracees:'astéracées', brassicacees:'choux (brassicacées)', amaranthacees:'amarantes', alliacees:'alliacées', apiacees:'apiacées', solanacees:'solanacées', cucurbitacees:'cucurbitacées',
  malvacees:'malvacées', fabacees:'légumineuses', poacees:'graminées', convolvulacees:'convolvulacées', aracees:'aracées', dioscoreacees:'ignames', euphorbiacees:'euphorbiacées', zingiberacees:'zingibéracées',
  musacees:'bananiers', bromeliacees:'ananas', caricacees:'papayer', passifloracees:'passiflores', cactacees:'cactus', anacardiacees:'anacardiacées (manguier, prunier)', lauracees:'avocatier', rutacees:'agrumes', annonacees:'annones', myrtacees:'myrtacées (goyavier)', sapindacees:'sapindacées (ramboutan)', arecacees:'palmiers'};
/* Fruits et cultures pérennes (on plante une fois, on récolte plusieurs années).
   ans = années jusqu'à la 1re récolte ; vie = années de production ; rdtAn = kg (ou pièces) par m² et par an en pleine production
   (moyenne mesurée en Guyane quand REF existe, sinon repère en bonnes conditions) ; recS = semaines de récolte par an ;
   d = écartement : r cm entre les rangs, p cm entre deux pieds sur le rang, n pieds par m² ;
   prix = €/kg moyen à Cayenne de départ (les mercuriales DAAF le remplacent) ; coutPl = plants et mise en place €/m² ; coutAn = entretien €/m²/an ; h = heures pour 100 m² par an ;
   saison = période de récolte principale en Guyane */
const VERGER = [
  {id:'banane_cuire',nom:'Banane à cuire (plantain)',fam:'musacees',ans:.75,vie:2.25,rdtAn:1.0,recS:52,prix:3.5,coutPl:1.5,coutAn:.16,h:3.8,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:400,p:200,n:.125,u:'rejets'}},
  {id:'bacove_beurre',nom:'Bacove beurre',fam:'musacees',ans:.75,vie:2.25,rdtAn:.75,recS:52,prix:3.0,coutPl:1.5,coutAn:.17,h:4.2,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:400,p:200,n:.125,u:'rejets'}},
  {id:'bacove_pomme',nom:'Bacove pomme',fam:'musacees',ans:.75,vie:2.25,rdtAn:.75,recS:52,prix:3.0,coutPl:1.5,coutAn:.17,h:4.2,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:400,p:200,n:.125,u:'rejets'}},
  {id:'bacove_vert',nom:'Bacove verte',fam:'musacees',ans:.75,vie:2.25,rdtAn:.75,recS:52,prix:2.4,coutPl:1.5,coutAn:.17,h:4.2,anim:.10,nuis:'charançon du bananier, cercosporiose, rongeurs',pluieMax:450,besoin:150,sP:.2,sS:.7,amp:.4,saison:'toute l’année',d:{r:400,p:200,n:.125,u:'rejets'}},
  {id:'ananas',nom:'Ananas',fam:'bromeliacees',ans:.85,vie:1.15,rdtAn:1.0,recS:8,prix:5.0,coutPl:2.5,coutAn:.14,h:5.3,anim:.10,nuis:'cochenilles (wilt), rongeurs',pluieMax:300,besoin:80,sP:.4,sS:.2,amp:.6,saison:'selon la date de plantation et l’induction florale',d:{r:130,p:45,n:1.7,u:'rejets'}},
  {id:'papaye',nom:'Papaye',fam:'caricacees',ans:.67,vie:2.33,rdtAn:.41,recS:52,prix:3.7,coutPl:.8,coutAn:.03,h:2,anim:.12,nuis:'mouches des fruits, acariens, virus',pluieMax:300,besoin:120,sP:.7,sS:.5,amp:.5,saison:'toute l’année',d:{r:350,p:240,n:.12,u:'plants'}},
  {id:'maracudja',nom:'Maracudja (fruit de la passion)',fam:'passifloracees',ans:.67,vie:1.33,rdtAn:.74,recS:30,prix:4.8,coutPl:1.5,coutAn:.15,h:3.2,anim:.10,nuis:'punaises, mouches des fruits, chenilles',pluieMax:300,besoin:110,sP:.6,sS:.5,amp:.6,saison:'surtout de décembre à juillet',d:{r:400,p:600,n:.042,u:'pieds sur treille'}},
  {id:'pitaya',nom:'Pitaya',fam:'cactacees',ans:2,vie:10,rdtAn:.26,recS:16,prix:5.0,coutPl:2.5,coutAn:.024,h:2.7,anim:.08,nuis:'pourriture des tiges, oiseaux, fourmis',pluieMax:250,besoin:60,sP:.8,sS:.1,amp:.6,saison:'saison des pluies',d:{r:300,p:270,n:.123,u:'plants'}},
  {id:'mangue',nom:'Mangue',fam:'anacardiacees',ans:4,vie:30,rdtAn:.9,recS:12,prix:3.6,coutPl:.3,coutAn:.3,h:8,anim:.15,nuis:'mouches des fruits, anthracnose, chauves-souris',pluieMax:300,besoin:80,sP:.6,sS:.1,amp:.8,saison:'d’octobre à janvier',d:{r:1000,p:800,n:.0125,u:'arbres greffés'}},
  {id:'avocat',nom:'Avocat',fam:'lauracees',ans:4,vie:25,rdtAn:.8,recS:12,prix:5.0,coutPl:.3,coutAn:.3,h:8,anim:.10,nuis:'pourriture des racines (sols mal drainés), punaises, rongeurs',pluieMax:250,besoin:100,sP:.8,sS:.4,amp:.6,saison:'surtout de juin à octobre',d:{r:800,p:800,n:.016,u:'arbres greffés'}},
  {id:'orange',nom:'Orange',fam:'rutacees',ans:2,vie:11,rdtAn:.52,recS:16,prix:3.4,coutPl:.4,coutAn:.14,h:4.2,anim:.10,nuis:'mouches des fruits, cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.5,saison:'surtout d’octobre à février',d:{r:700,p:650,n:.022,u:'arbres greffés'}},
  {id:'mandarine',nom:'Mandarine',fam:'rutacees',ans:2,vie:10,rdtAn:.64,recS:16,prix:4.5,coutPl:.4,coutAn:.11,h:3.7,anim:.10,nuis:'mouches des fruits, cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.5,saison:'surtout d’octobre à février',d:{r:650,p:500,n:.031,u:'arbres greffés'}},
  {id:'citron',nom:'Citron vert',fam:'rutacees',ans:2,vie:10,rdtAn:.86,recS:40,prix:6.3,coutPl:.4,coutAn:.12,h:3.6,anim:.08,nuis:'cochenilles, chancre, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.6,saison:'presque toute l’année',d:{r:850,p:850,n:.014,u:'arbres greffés'}},
  {id:'chadeque',nom:'Chadèque',fam:'rutacees',ans:2,vie:13,rdtAn:.71,recS:12,prix:2.9,coutPl:.4,coutAn:.12,h:3.4,anim:.08,nuis:'cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.4,saison:'surtout d’août à décembre',d:{r:900,p:900,n:.012,u:'arbres'}},
  {id:'pamplemousse',nom:'Pamplemousse',fam:'rutacees',ans:2,vie:13,rdtAn:.71,recS:12,prix:3.5,coutPl:.4,coutAn:.12,h:3.4,anim:.08,nuis:'cochenilles, greening (HLB)',pluieMax:300,besoin:100,sP:.5,sS:.4,amp:.4,saison:'surtout d’août à décembre',d:{r:900,p:900,n:.012,u:'arbres greffés'}},
  {id:'corossol',nom:'Corossol',fam:'annonacees',ans:3,vie:15,rdtAn:.8,recS:20,prix:8.0,coutPl:.4,coutAn:.4,h:12,anim:.15,nuis:'punaises, foreurs des fruits, anthracnose',pluieMax:300,besoin:100,sP:.6,sS:.4,amp:.5,saison:'surtout de juillet à décembre',d:{r:500,p:500,n:.04,u:'arbres'}},
  {id:'goyave',nom:'Goyave',fam:'myrtacees',ans:2,vie:20,rdtAn:1.5,recS:16,prix:5.0,coutPl:.3,coutAn:.3,h:12,anim:.15,nuis:'mouches des fruits, oiseaux',pluieMax:350,besoin:90,sP:.5,sS:.3,amp:.5,saison:'surtout de juillet à octobre',d:{r:500,p:400,n:.05,u:'arbres'}},
  {id:'prune_cythere',nom:'Prune de Cythère',fam:'anacardiacees',ans:3,vie:25,rdtAn:1.5,recS:16,prix:3.3,coutPl:.3,coutAn:.2,h:8,anim:.10,nuis:'mouches des fruits, oiseaux',pluieMax:350,besoin:90,sP:.4,sS:.3,amp:.5,saison:'surtout d’août à décembre',d:{r:600,p:600,n:.028,u:'arbres'}},
  {id:'ramboutan',nom:'Ramboutan',fam:'sapindacees',ans:5,vie:30,rdtAn:.8,recS:8,prix:7.0,coutPl:.5,coutAn:.4,h:10,anim:.15,nuis:'chauves-souris, oiseaux, foreurs',pluieMax:400,besoin:130,sP:.4,sS:.6,amp:.5,saison:'surtout de janvier à avril',d:{r:800,p:800,n:.016,u:'arbres greffés'}},
  {id:'parepou',nom:'Parépou',fam:'arecacees',ans:2,vie:16,rdtAn:.30,recS:12,prix:6.0,coutPl:.3,coutAn:.2,h:8,anim:.12,nuis:'charançon des palmiers, rongeurs, oiseaux',pluieMax:500,besoin:130,sP:.2,sS:.5,amp:.5,saison:'surtout de décembre à mars',d:{r:560,p:560,n:.032,u:'palmiers'}},
  {id:'comou',nom:'Comou',fam:'arecacees',ans:6,vie:40,rdtAn:.3,recS:12,prix:5.0,coutPl:.2,coutAn:.1,h:5,anim:.10,nuis:'rongeurs, oiseaux',pluieMax:600,besoin:140,sP:.1,sS:.5,amp:.4,saison:'surtout de janvier à juin',d:{r:600,p:600,n:.028,u:'palmiers'}},
  {id:'coco',nom:'Coco sec',fam:'arecacees',ans:5,vie:50,rdtAn:.96,recS:52,prix:1.4,u:'pièce',coutPl:.2,coutAn:.15,h:5,anim:.08,nuis:'charançon des palmiers, rats',pluieMax:500,besoin:120,sP:.1,sS:.4,amp:.3,saison:'toute l’année',d:{r:800,p:800,n:.016,u:'cocotiers'}}
];
VERGER.forEach(c=>Object.assign(c, {cat:'verger', perenne:true, lune:'haut', paques:false}));
/* D'où viennent les rendements des fruits.
   REF : Référentiel technico-économique de Guyane (Collectivité territoriale de Guyane, 2019), fiches faites avec les agriculteurs :
   moyenne des façons de faire rencontrées en Guyane, quantité vendable « hors pertes » (les pertes au champ sont déjà déduites).
   moy, min, max en kg par m² et par an en pleine production (1 t par hectare = 0,1 kg par m²) ; prod = récolte des premières années ;
   irr = papaye arrosée au goutte à goutte (fiche à part) ; pertes = part perdue au champ, déjà déduite. src 'reunion' = pas de fiche en Guyane.
   ECO : FAO Ecocrop (pluie idéale par an en mm, lumière, sol). Lumière : vb plein soleil, cs ciel dégagé, cl ciel nuageux, ls ombre légère. */
const SOL_BANANE = 'Sol sain, qui ne garde pas l’eau, riche en azote et en potasse. Trop d’eau étouffe les racines.';
const REF = {
  banane_cuire:{moy:1.0, min:.5, max:1.2, prod:[.37,.95], sol:SOL_BANANE},
  bacove_beurre:{moy:.75, prod:[.15,.73,.78], fiche:'bacove', sol:SOL_BANANE},
  bacove_pomme:{moy:.75, prod:[.15,.73,.78], fiche:'bacove', sol:SOL_BANANE},
  bacove_vert:{moy:.75, prod:[.15,.73,.78], fiche:'bacove', sol:SOL_BANANE},
  ananas:{moy:1.0, min:.4, max:2.5, prod:[.53], sol:'Sol meuble, drainé et acide. L’ananas ne doit pas manquer d’eau quand le fruit se forme.'},
  papaye:{moy:.41, min:.2, max:.6, pertes:.2, prod:[.35,.53,.36], irr:{moy:1.5, min:.6, max:2.2, pertes:.1, prod:[.92,2.17,1.42], h:5.1, coutAn:.37}, sol:'Sol léger, qui ne garde pas l’eau, au pH neutre et riche en matière organique, sur un terrain jamais inondé.'},
  maracudja:{moy:.74, pertes:.2, prod:[.27], note:'La fiche donne 7,4 t par hectare la 2e année, mais son tableau de calcul compte 4,7 t : comparez avec vos récoltes.', sol:'Sol riche, profond, qui ne garde pas l’eau.'},
  pitaya:{moy:.26, prod:[0,0,.04], note:'La fiche écrit 6,4 t par hectare, le même chiffre que la mandarine. Son tableau de calcul compte 2,6 t en pleine production : l’appli garde 2,6 t.', sol:'Sol léger et sableux, qui ne garde pas l’eau, au pH neutre, en plein soleil.'},
  orange:{moy:.52, min:.3, max:.8, pertes:.3, prod:[0,0,.18,.40], sol:'Sol profond et aéré.'},
  citron:{moy:.86, min:.3, max:1.5, pertes:.15, prod:[0,0,.27,.82,.82], sol:'Sol profond et aéré.'},
  mandarine:{moy:.64, min:.4, max:1.1, pertes:.1, prod:[0,0,.15,.26], sol:'Sol léger, qui ne garde pas l’eau, au pH neutre.'},
  chadeque:{moy:.71, min:.5, max:1.0, pertes:.2, prod:[0,0,.11,.38], sol:'Sol profond et aéré.'},
  pamplemousse:{moy:.71, min:.5, max:1.0, pertes:.2, prod:[0,0,.11,.38], fiche:'chadèque', note:'Pas de fiche pour le pamplemousse : ce sont les chiffres du chadèque, que l’on appelle aussi pamplemousse en Guyane.', sol:'Sol profond et aéré.'},
  parepou:{moy:.30, min:.2, max:.5, sol:'Sol qui ne reste jamais gorgé d’eau.'},
  mangue:{moy:.9, src:'reunion', note:'Pas de fiche en Guyane : c’est la moyenne relevée pendant 10 ans à La Réunion pour les variétés Cogshall et José (guide de production intégrée de mangues, 2009). L’appli retire ensuite les pertes de votre zone.'}
};
const ECO_BAN = {p:[1200,3600], lo:'vb cl', la:'vb ls', tx:'medium organic', pr:'deep', ph:[5.5,7.5], fe:'high'};
const ECO = {
  banane_cuire:{p:[1400,2400], lo:'vb cs', la:'vb cl', tx:'medium light', pr:'deep', ph:[5.5,6.5], fe:'high'},
  bacove_beurre:ECO_BAN, bacove_pomme:ECO_BAN, bacove_vert:ECO_BAN,
  ananas:{p:[800,2500], lo:'cs cl', la:'vb ls', tx:'medium light', pr:'medium', ph:[4.5,8], fe:'moderate'},
  papaye:{p:[1500,2500], lo:'vb cs', la:'vb cl', tx:'medium organic', pr:'deep', ph:[5.5,7], fe:'high'},
  maracudja:{p:[1600,2000], lo:'vb cs', la:'vb cl', tx:'heavy medium light', pr:'deep', ph:[5.5,7.5], fe:'moderate'},
  pitaya:{p:null, lo:'cs vb', la:'cl vb', tx:'wide', pr:'deep', ph:[5.3,6.7], fe:'moderate'},
  mangue:{p:[600,1500], lo:'vb', la:'cl vb', tx:'medium light', pr:'deep', ph:[5.5,7.5], fe:'moderate'},
  avocat:{p:[500,2000], lo:'vb', la:'cs vb', tx:'medium', pr:'deep', ph:[5,5.8], fe:'moderate'},
  orange:{p:[1200,2000], lo:'vb', la:'vb cs', tx:'medium light', pr:'deep', ph:[5,6], fe:'moderate'},
  mandarine:{p:[1200,1800], lo:'vb', la:'vb cs', tx:'medium light', pr:'deep', ph:[6,6.8], fe:'high'},
  citron:{p:[2200,2700], lo:'vb', la:'vb cs', tx:'medium light', pr:'medium', ph:[6,6.5], fe:'moderate'},
  chadeque:{p:[1500,2500], lo:'cs vb', la:'cl vb', tx:'medium organic', pr:'deep', ph:[5.5,7], fe:'high'},
  pamplemousse:{p:[1500,2300], lo:'vb', la:'vb cs', tx:'medium light', pr:'deep', ph:[6.5,7.3], fe:'high'},
  corossol:{p:[1200,2200], lo:'vb cs', la:'vb cl', tx:'heavy medium', pr:'deep', ph:[5.5,6.5], fe:'moderate'},
  goyave:{p:[1000,3000], lo:'vb cs', la:'vb cl', tx:'medium organic', pr:'medium', ph:[5.5,7.5], fe:'high'},
  prune_cythere:{p:[900,1800], lo:'vb', la:'vb cs', tx:'medium light', pr:'deep', ph:[5.5,6.5], fe:'high'},
  ramboutan:{p:[2000,3000], lo:'cs cl', la:'cs ls', tx:'medium', pr:'deep', ph:[5,6.5], fe:'high'},
  parepou:{p:[2000,4000], lo:'vb cs', la:'vb ls', tx:'heavy medium', pr:'medium', ph:[5,6.5], fe:'high'},
  coco:{p:[1200,2400], lo:'vb', la:'vb cl', tx:'medium light', pr:'deep', ph:[5,8], fe:'high'}
};
const PRESSION_NOM = {faible:'faible', moyenne:'moyenne', forte:'forte'}, moyV = a => a.reduce((x,y)=>x+y,0)/a.length;
const enGuyane = c => REF[c.id] && REF[c.id].src !== 'reunion';
const parHa = (c, v) => U(c)==='kg' ? `${nfD(Math.round(v*100)/10)} t par hectare` : `${nf0.format(Math.round(v*1000)*10)} ${Uq(c)} par hectare`;
const soleilTxt = e => { const has = (x, k) => x.split(' ').includes(k);
  return (has(e.lo,'vb') ? 'Plein soleil' : 'Beaucoup de lumière') + (has(e.la,'ls') ? ', supporte un peu d’ombre' : (has(e.lo,'cl') || has(e.la,'cl')) ? ', supporte les jours couverts' : ', sans ombre'); };
const TX = {heavy:'argileux', medium:'limoneux', light:'sableux', organic:'riche en humus'};
const solEco = e => `Sol bien drainé, ${e.tx==='wide' ? 'de tous types' : e.tx.split(' ').map(k=>TX[k]).join(' ou ')}, ${e.pr==='deep' ? 'profond (plus de 1,5 m de bonne terre)' : 'avec 50 cm à 1,5 m de bonne terre'}, ${e.fe==='high' ? 'riche' : 'moyennement riche'}, pH ${nfD(e.ph[0])} à ${nfD(e.ph[1])}`;
const pluieTxt = e => e.p ? `${nf0.format(e.p[0])} à ${nf0.format(e.p[1])} mm par an` : 'pas de chiffre fiable';

const ALL = CULTURES.concat(VERGER);
const U = c => c.u || 'kg';
const CROP = Object.fromEntries(ALL.map(c=>[c.id,c]));
/* Variation et associations des cultures
   1. Ravageurs et maladies partagés : deux cultures du même groupe se transmettent ces ennemis.
      mois = temps sans culture hôte pour que le sol ou la parcelle s'en débarrasse en bonne partie ;
      vole = insectes qui passent d'une planche à la voisine (les autres restent dans le sol : ils comptent pour la succession au même endroit). */
const SOLANA = ['tomate','poivron','aubergine','piment','piment_veg'], CUCURB = ['concombre','concombre_long','concombre_piquant','concombre_torchon','sorossi','courgette','christophine','giraumon','pasteque','melon'];
const RAV = {
  ralstonia:{nom:'flétrissement bactérien', mois:24, c:SOLANA},
  nematodes:{nom:'nématodes à galles', mois:6, c:SOLANA.concat(CUCURB, ['gombo','haricot','haricot_vert','laitue','patate','igname','igname_jaune','igname_violet','gingembre'])},
  mouche_cucurb:{nom:'mouches des cucurbitacées', mois:6, vole:true, c:CUCURB},
  chrysomeles:{nom:'chrysomèles', mois:4, vole:true, c:CUCURB.concat(['haricot','haricot_vert'])},
  chenilles_chou:{nom:'teigne et chenilles du chou, altises', mois:6, vole:true, c:['chou','chou_chinois','packchoi','navet','radis']},
  aleurodes:{nom:'mouches blanches et virus qu’elles transmettent', mois:3, vole:true, c:SOLANA.concat(['gombo','haricot','haricot_vert','concombre','concombre_long','courgette','melon','pasteque','patate'])},
  thrips:{nom:'thrips', mois:3, vole:true, c:['cive','piment','piment_veg','poivron']},
  charancon:{nom:'charançon de la patate douce', mois:12, c:['patate']},
  cochenilles:{nom:'cochenilles des tubercules', mois:12, c:['igname','igname_jaune','igname_violet','manioc']}
};
const RAV_DE = {}; for (const g in RAV) for (const id of RAV[g].c) (RAV_DE[id] = RAV_DE[id] || []).push(g);
const ravCommuns = (a, b, vole) => (RAV_DE[a.id]||[]).filter(g=>(RAV_DE[b.id]||[]).includes(g) && (!vole || RAV[g].vole));
/* 2. Ce que chaque culture prend ou laisse dans le sol
      fixe = légumineuse : ses racines fixent l'azote de l'air et en laissent pour la culture suivante ;
      exigeant = prend beaucoup d'azote et de potasse ; econome = se contente des restes ;
      profond = racines profondes : remontent des éléments que les cultures à racines courtes n'atteignent pas, et les laissent dans leurs résidus. */
const SOLR = {
  fixe:['haricot','haricot_vert'],
  exigeant:SOLANA.concat(CUCURB, ['chou','chou_chinois','packchoi','mais']),
  econome:['radis','navet','cive','persil','manioc','patate'],
  profond:['tomate','aubergine','gombo','oseille','manioc','patate','igname','igname_jaune','igname_violet','mais','giraumon','pasteque','christophine','dachine','tayove'],
  court:['laitue','chou_chinois','packchoi','radis','navet','cive','persil','bredes','haricot_vert','concombre','concombre_long','courgette']
};
const role = (c, k) => SOLR[k].includes(c.id);
/* Effet de la culture précédente (prev) sur la suivante (c), mo = mois écoulés depuis sa plantation (0 = elle vient d'être récoltée) ;
   enPlace = la culture précédente pousse encore : seuls les ennemis comptent, pas ce qu'elle laissera dans le sol.
   pen > 0 : rendement en baisse ; pen < 0 : rendement en hausse. */
function suite(prev, c, mo, enPlace){
  const r = {pen:0, why:[]}; if (!prev || prev.perenne || c.perenne) return r;
  mo = mo || 0;
  if (prev.fam === c.fam){ let p = 0, w = '';
    if (c.fam==='solanacees' && mo < 24){ p = .35*(1 + .3*state.basse/100); w = 'risque de flétrissement bactérien et de nématodes'; }
    else if (c.fam==='cucurbitacees' && mo < 12){ p = .2; w = 'risque de fusariose et de nématodes'; }
    else if (c.fam==='brassicacees' && mo < 12){ p = .15; w = 'risque de hernie et de ravageurs du chou'; }
    else if (mo < 6){ p = .1; w = 'sol fatigué par la même famille'; }
    if (p && prev.id===c.id) p += .05;
    if (p){ r.pen += p; r.why.push(w); }
  } else {
    const g = ravCommuns(prev, c).filter(k=>mo < RAV[k].mois);
    if (g.length){ r.pen += Math.min(.12, .06*g.length); r.why.push('mêmes ennemis (' + g.map(k=>RAV[k].nom).join(', ') + ')'); }
  }
  if (enPlace) return r;
  if (role(prev,'fixe') && mo < 8 && !role(c,'fixe')){ const b = role(c,'exigeant') ? .10 : .05; r.pen -= b; r.why.push('le haricot a laissé de l’azote dans le sol'); }
  else if (role(prev,'exigeant') && role(c,'exigeant') && prev.fam !== c.fam && mo < 6){ r.pen += .05; r.why.push('sol appauvri par une autre culture gourmande'); }
  if (role(prev,'profond') && role(c,'court') && mo < 8){ r.pen -= .03; r.why.push('les racines profondes du précédent ont remonté des éléments nutritifs'); }
  return r;
}
/* 3. Bons voisins : cultures qui s'aident quand elles poussent en même temps, côte à côte ou en rangs alternés */
const BONS = [
  {c:['mais','haricot'], x:'le haricot grimpe sur le maïs et lui laisse de l’azote'},
  {c:['mais','giraumon'], x:'le giraumon couvre le sol au pied du maïs, garde la fraîcheur et limite les herbes'},
  {c:['tomate','cive'], x:'la cive en bordure gêne une partie des insectes de la tomate'},
  {c:['chou','cive'], x:'l’odeur de la cive éloigne en partie les papillons dont les chenilles mangent les choux'},
  {c:['chou','persil'], x:'le persil attire les petites guêpes qui parasitent les chenilles du chou'},
  {c:['chou_chinois','cive'], x:'l’odeur de la cive éloigne en partie les papillons des choux'},
  {c:['packchoi','cive'], x:'l’odeur de la cive éloigne en partie les papillons des choux'},
  {c:['laitue','gombo'], x:'en saison sèche, la laitue souffre moins de la chaleur à l’ombre du gombo'},
  {c:['laitue','mais'], x:'en saison sèche, la laitue souffre moins de la chaleur à l’ombre du maïs'},
  {c:['manioc','patate'], x:'la patate douce entre les rangs couvre le sol et limite les mauvaises herbes'},
  {c:['manioc','haricot'], x:'le haricot entre les jeunes boutures couvre le sol et enrichit en azote'},
  {c:['aubergine','haricot_vert'], x:'le haricot vert enrichit le sol en azote sans partager les maladies de l’aubergine'},
  {c:['concombre','radis'], x:'le radis, vite récolté, occupe le sol pendant que le concombre s’installe'},
  {c:['concombre_long','cive'], x:'la cive en bordure gêne une partie des insectes'},
  {c:['laitue','radis'], x:'deux cultures courtes à racines différentes, sur le même rang'},
  {c:['dachine','igname'], x:'la dachine profite de l’ombre légère et de l’humidité au pied des tuteurs d’igname'},
  {c:['gombo','haricot'], x:'le haricot couvre le sol entre les pieds de gombo et lui laisse de l’azote'},
  {c:['oseille','patate'], x:'la patate douce couvre le sol entre les pieds d’oseille'},
  {c:['persil','tomate'], x:'le persil attire les insectes utiles qui mangent les pucerons'},
  {c:['banane_cuire','dachine'], x:'la dachine et le tayove poussent bien à l’ombre des bananiers'},
  {c:['banane_cuire','tayove'], x:'le tayove pousse bien à l’ombre des bananiers'},
  {c:['papaye','ananas'], x:'l’ananas occupe le sol entre les jeunes papayers et rapporte avant eux'},
  {c:['mangue','ananas'], x:'les premières années, l’ananas entre les jeunes arbres rapporte en attendant les fruits'},
  {c:['orange','haricot'], x:'le haricot entre les jeunes agrumes couvre le sol et l’enrichit en azote'},
  {c:['avocat','banane_cuire'], x:'le bananier fait de l’ombre aux jeunes avocatiers, qui craignent le plein soleil les premières années'}
];
const bonsVoisins = c => BONS.filter(b=>b.c.includes(c.id)).map(b=>({o:CROP[b.c.find(id=>id!==c.id)], x:b.x})).filter(v=>v.o);

/* Sols : grands domaines géologiques de Guyane (BRGM) et sols qu'ils donnent en terre haute et en terre basse */
const SOLS = {
  ferral:{nom:'sol ferrallitique', court:'ferrallitique', pluie:.8, sec:1.0, besoin:1.0, rdt:.95, desc:'argile rouge ou jaune, acide, bien drainée (socle ancien)'},
  sable:{nom:'sable blanc de savane', court:'sable blanc', pluie:.65, sec:1.5, besoin:1.3, rdt:.8, desc:'très drainant et pauvre, sèche vite (plaine côtière ancienne, série Coswine)'},
  argile:{nom:'argile marine', court:'argile marine', pluie:1.5, sec:.7, besoin:.9, rdt:1.05, desc:'fertile mais gorgée d’eau en saison des pluies (plaine côtière récente, série Demerara)'},
  pegasse:{nom:'pégasse', court:'pégasse', pluie:1.9, sec:.6, besoin:.8, rdt:.8, desc:'sol tourbeux de marais, très mal drainé et acide : buttes ou drainage indispensables'},
  alluvion:{nom:'alluvions de rivière', court:'alluvions', pluie:1.15, sec:.85, besoin:.95, rdt:1.1, desc:'fertiles, drainage moyen, risque de crue'}
};
const NODE_SOL = {cayenne:['ferral','argile'], remire:['ferral','argile'], matoury:['ferral','argile'], tonate:['sable','argile'], montsinery:['ferral','pegasse'], tonnegrande:['ferral','argile'],
  kourou:['sable','argile'], sinnamary:['sable','argile'], iracoubo:['sable','pegasse'], slm:['sable','alluvion'], javouhey:['sable','argile'], mana:['sable','argile'], awala:['sable','pegasse'],
  apatou:['ferral','alluvion'], roura:['ferral','argile'], cacao:['ferral','alluvion'], kaw:['ferral','pegasse'], regina:['ferral','alluvion'], stgeorges:['ferral','alluvion'],
  maripasoula:['ferral','alluvion'], papaichton:['ferral','alluvion'], grandsanti:['ferral','alluvion'], saul:['ferral','alluvion']};
let SOILFX = {haut:'ferral', bas:'argile', pluie:1, sec:1, besoin:1, rdt:1};
const PLANTS_IDX = {2020:100, 2023:112.3, 2024:110.7}; // IPAMPA « semences et plants », base 100 en 2020 (Agreste)
const ZONE = Object.fromEntries(ZONES.map(z=>[z.id,z]));
const MKT = Object.fromEntries(MARCHES.map(m=>[m.id,m]));
const IDX = [1.00,0.97,0.95,1.05,1.16,1.22,1.14,1.00,0.88,0.84,0.87,0.96];
const IDXM = IDX.reduce((a,b)=>a+b,0)/12;
const ABRI_AN = 3.0, ABRI_RDT = 1.3, FRET_KG = 1.6, ELAST = 0.4;
let ALEA = 0.15; // aléa de marché, recalculé sur les mercuriales dès qu'il y a assez de relevés
const PRESSION = {faible:.5, moyenne:1, forte:1.8};
const CAT_COL = {feuille:'var(--c-feuille)', fruit:'var(--c-fruit)', courge:'var(--c-courge)', racine:'var(--c-racine)', verger:'var(--c-verger)'};
const CONDUITE_TXT = {sec:'plein champ sans arrosage', irrigue:'plein champ arrosé', abri:'sous abri arrosé'};
const LUNE_BONUS = .03;

/* ---------- État ---------- */
const DEF = {zone:'cayenne', lieu:{mode:'node', id:'cayenne'}, conso:10, fuel:'gazole', trips:2, place:15, usure:0.10, conduite:'sec', surface:1000, vendu:80, basse:30, mo:'smic', taux:12.31, parcelle:'', parcelles:[], plantations:[], pression:'moyenne', metric:'mois', scenario:'moyenne',
  cats:{feuille:true,fruit:true,courge:true,racine:true,verger:true}, crop:'tomate', week:0, overrides:{}, planches:4, planMode:'max'};
let state = JSON.parse(JSON.stringify(DEF));
const KEY = 'calendrier-maraicher-guyane-v3';
try { const s = JSON.parse(localStorage.getItem(KEY)||'null'); if (s && typeof s==='object') state = Object.assign(state, s, {week:0}); } catch(e){}
if (!ZONE[state.zone]) state.zone = 'cayenne';
if (![1,2,3,4,6].includes(state.planches)) state.planches = 4;
if (!['max','mix'].includes(state.planMode)) state.planMode = 'max';
if (!CROP[state.crop]) state.crop = 'tomate';
if (!PRESSION[state.pression]) state.pression = 'moyenne';
state.cats = Object.assign({}, DEF.cats, state.cats);
if (!['feuille','fruit','courge','racine'].some(k=>state.cats[k])) state.cats.feuille = true;
delete state.perso; delete state.tc;
if (state.defautSec !== 1){ state.conduite = 'sec'; state.defautSec = 1; }
if (!Array.isArray(state.parcelles)) state.parcelles = [];
if (!Array.isArray(state.plantations)) state.plantations = [];
if (!state.lieu || !state.lieu.mode) state.lieu = {mode:'node', id:{cayenne:'cayenne',macouria:'tonate',kourou:'kourou',ouest:'slm',cacao:'cacao',est:'regina',fleuve:'maripasoula'}[state.zone] || 'cayenne'};
if (!['essence','gazole'].includes(state.fuel)) state.fuel = 'gazole';
function save(){ try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){} window.dispatchEvent(new Event('cmg:save')); }
let OFFICIEL = {"maj":"2026-11-30","releves":[{"date":"2026-02-28","produit":"ananas","prix":4.7},{"date":"2026-02-28","produit":"aubergine","prix":3.3},{"date":"2026-02-28","produit":"avocat","prix":6.4},{"date":"2026-02-28","produit":"bacove_beurre","prix":3.1},{"date":"2026-02-28","produit":"bacove_pomme","prix":2.9},{"date":"2026-02-28","produit":"bacove_vert","prix":2.7},{"date":"2026-02-28","produit":"banane_cuire","prix":3.7},{"date":"2026-02-28","produit":"bredes","prix":6.3},{"date":"2026-02-28","produit":"chadeque","prix":2.9},{"date":"2026-02-28","produit":"chou","prix":4.4},{"date":"2026-02-28","produit":"chou_chinois","prix":4.5},{"date":"2026-02-28","produit":"christophine","prix":4.8},{"date":"2026-02-28","produit":"citron","prix":4.2},{"date":"2026-02-28","produit":"cive","prix":10.1},{"date":"2026-02-28","produit":"coco","prix":1.8},{"date":"2026-02-28","produit":"concombre","prix":2.4},{"date":"2026-02-28","produit":"concombre_long","prix":2.2},{"date":"2026-02-28","produit":"concombre_piquant","prix":3.8},{"date":"2026-02-28","produit":"concombre_torchon","prix":3.2},{"date":"2026-02-28","produit":"courgette","prix":3.8},{"date":"2026-02-28","produit":"dachine","prix":4.5},{"date":"2026-02-28","produit":"gingembre","prix":10.0},{"date":"2026-02-28","produit":"giraumon","prix":2.8},{"date":"2026-02-28","produit":"gombo","prix":6.0},{"date":"2026-02-28","produit":"haricot","prix":3.8},{"date":"2026-02-28","produit":"haricot_vert","prix":5.6},{"date":"2026-02-28","produit":"igname","prix":4.4},{"date":"2026-02-28","produit":"laitue","prix":8.9},{"date":"2026-02-28","produit":"mais","prix":5.1},{"date":"2026-02-28","produit":"mandarine","prix":4.4},{"date":"2026-02-28","produit":"mangue","prix":3.7},{"date":"2026-02-28","produit":"manioc","prix":2.5},{"date":"2026-02-28","produit":"maracudja","prix":5.2},{"date":"2026-02-28","produit":"navet","prix":2.6},{"date":"2026-02-28","produit":"orange","prix":3.8},{"date":"2026-02-28","produit":"papaye","prix":3.7},{"date":"2026-02-28","produit":"parepou","prix":4.8},{"date":"2026-02-28","produit":"pasteque","prix":2.0},{"date":"2026-02-28","produit":"patate","prix":3.8},{"date":"2026-02-28","produit":"persil","prix":18.9},{"date":"2026-02-28","produit":"pitaya","prix":5.5},{"date":"2026-02-28","produit":"poivron","prix":9.4},{"date":"2026-02-28","produit":"prune_cythere","prix":3.2},{"date":"2026-02-28","produit":"ramboutan","prix":6.1},{"date":"2026-02-28","produit":"sorossi","prix":4.4},{"date":"2026-02-28","produit":"tomate","prix":6.2},{"date":"2026-03-07","produit":"ananas","prix":4.5},{"date":"2026-03-07","produit":"aubergine","prix":3.2},{"date":"2026-03-07","produit":"avocat","prix":6.1},{"date":"2026-03-07","produit":"bacove_beurre","prix":3.2},{"date":"2026-03-07","produit":"bacove_pomme","prix":3.0},{"date":"2026-03-07","produit":"bacove_vert","prix":2.5},{"date":"2026-03-07","produit":"banane_cuire","prix":3.7},{"date":"2026-03-07","produit":"bredes","prix":6.2},{"date":"2026-03-07","produit":"chadeque","prix":3.0},{"date":"2026-03-07","produit":"chou","prix":4.4},{"date":"2026-03-07","produit":"chou_chinois","prix":4.2},{"date":"2026-03-07","produit":"christophine","prix":4.0},{"date":"2026-03-07","produit":"citron","prix":3.8},{"date":"2026-03-07","produit":"cive","prix":8.8},{"date":"2026-03-07","produit":"coco","prix":1.8},{"date":"2026-03-07","produit":"concombre","prix":2.2},{"date":"2026-03-07","produit":"concombre_long","prix":2.2},{"date":"2026-03-07","produit":"concombre_piquant","prix":3.4},{"date":"2026-03-07","produit":"concombre_torchon","prix":3.2},{"date":"2026-03-07","produit":"courgette","prix":8.0},{"date":"2026-03-07","produit":"dachine","prix":4.3},{"date":"2026-03-07","produit":"gingembre","prix":10.0},{"date":"2026-03-07","produit":"giraumon","prix":2.7},{"date":"2026-03-07","produit":"gombo","prix":5.7},{"date":"2026-03-07","produit":"haricot","prix":3.2},{"date":"2026-03-07","produit":"haricot_vert","prix":5.9},{"date":"2026-03-07","produit":"igname","prix":4.5},{"date":"2026-03-07","produit":"laitue","prix":6.8},{"date":"2026-03-07","produit":"mais","prix":5.0},{"date":"2026-03-07","produit":"mandarine","prix":4.6},{"date":"2026-03-07","produit":"mangue","prix":3.6},{"date":"2026-03-07","produit":"manioc","prix":2.5},{"date":"2026-03-07","produit":"maracudja","prix":5.0},{"date":"2026-03-07","produit":"navet","prix":2.6},{"date":"2026-03-07","produit":"orange","prix":3.7},{"date":"2026-03-07","produit":"papaye","prix":3.7},{"date":"2026-03-07","produit":"parepou","prix":4.4},{"date":"2026-03-07","produit":"pasteque","prix":1.9},{"date":"2026-03-07","produit":"patate","prix":3.8},{"date":"2026-03-07","produit":"persil","prix":18.2},{"date":"2026-03-07","produit":"pitaya","prix":5.8},{"date":"2026-03-07","produit":"poivron","prix":9.5},{"date":"2026-03-07","produit":"prune_cythere","prix":3.4},{"date":"2026-03-07","produit":"ramboutan","prix":6.3},{"date":"2026-03-07","produit":"sorossi","prix":4.4},{"date":"2026-03-07","produit":"tomate","prix":5.8},{"date":"2026-03-14","produit":"ananas","prix":4.9,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-03-14","produit":"aubergine","prix":3.0,"min":1.8,"max":5.0,"obs":3.0},{"date":"2026-03-14","produit":"avocat","prix":5.9,"min":5.0,"max":8.0,"obs":5.0},{"date":"2026-03-14","produit":"bacove_beurre","prix":3.1,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-03-14","produit":"bacove_pomme","prix":2.9,"min":2.0,"max":4.5,"obs":3.0},{"date":"2026-03-14","produit":"bacove_vert","prix":2.0,"min":2.0,"max":2.0,"obs":2.0},{"date":"2026-03-14","produit":"banane_cuire","prix":3.8,"min":2.8,"max":6.0,"obs":4.0},{"date":"2026-03-14","produit":"bredes","prix":6.1,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-03-14","produit":"chadeque","prix":3.0,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-03-14","produit":"chou","prix":4.1,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-03-14","produit":"chou_chinois","prix":4.1,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-03-14","produit":"christophine","prix":4.6,"min":4.0,"max":5.5,"obs":4.0},{"date":"2026-03-14","produit":"citron","prix":3.6,"min":2.5,"max":4.8,"obs":4.0},{"date":"2026-03-14","produit":"cive","prix":7.9,"min":5.0,"max":11.0,"obs":8.0},{"date":"2026-03-14","produit":"coco","prix":1.9,"min":1.5,"max":2.0,"obs":2.0},{"date":"2026-03-14","produit":"concombre","prix":2.1,"min":1.0,"max":3.5,"obs":2.0},{"date":"2026-03-14","produit":"concombre_long","prix":2.0,"min":1.3,"max":3.5,"obs":2.0},{"date":"2026-03-14","produit":"concombre_piquant","prix":3.3,"min":1.8,"max":5.0,"obs":4.0},{"date":"2026-03-14","produit":"concombre_torchon","prix":2.9,"min":2.0,"max":4.0,"obs":3.5},{"date":"2026-03-14","produit":"courgette","prix":6.3,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-03-14","produit":"dachine","prix":4.3,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-03-14","produit":"gingembre","prix":10.6,"min":7.0,"max":18.0,"obs":10.0},{"date":"2026-03-14","produit":"giraumon","prix":2.5,"min":1.8,"max":3.5,"obs":3.0},{"date":"2026-03-14","produit":"gombo","prix":5.6,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-03-14","produit":"goyave","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-03-14","produit":"haricot","prix":3.2,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-03-14","produit":"haricot_vert","prix":6.0,"min":5.0,"max":7.0,"obs":6.0},{"date":"2026-03-14","produit":"igname","prix":4.2,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-03-14","produit":"laitue","prix":5.7,"min":3.0,"max":12.0,"obs":5.0},{"date":"2026-03-14","produit":"mais","prix":5.0,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-03-14","produit":"mandarine","prix":4.8,"min":3.5,"max":6.0,"obs":5.0},{"date":"2026-03-14","produit":"mangue","prix":4.1,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-03-14","produit":"manioc","prix":2.3,"min":1.8,"max":3.0,"obs":2.0},{"date":"2026-03-14","produit":"maracudja","prix":5.2,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-03-14","produit":"navet","prix":2.4,"min":1.5,"max":3.5,"obs":2.0},{"date":"2026-03-14","produit":"orange","prix":3.9,"min":3.0,"max":4.0,"obs":4.0},{"date":"2026-03-14","produit":"oseille","prix":3.4,"min":2.5,"max":6.0,"obs":2.5},{"date":"2026-03-14","produit":"packchoi","prix":4.0,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-03-14","produit":"papaye","prix":3.9,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-03-14","produit":"parepou","prix":4.2,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-03-14","produit":"pasteque","prix":2.0,"min":1.5,"max":2.8,"obs":2.0},{"date":"2026-03-14","produit":"patate","prix":3.8,"min":2.5,"max":4.5,"obs":4.0},{"date":"2026-03-14","produit":"persil","prix":18.0,"min":13.3,"max":25.0,"obs":20.0},{"date":"2026-03-14","produit":"piment","prix":9.8,"min":7.0,"max":12.0,"obs":10.0},{"date":"2026-03-14","produit":"piment_veg","prix":9.4,"min":6.0,"max":13.0,"obs":10.0},{"date":"2026-03-14","produit":"pitaya","prix":6.6,"min":5.0,"max":9.0,"obs":6.0},{"date":"2026-03-14","produit":"poivron","prix":9.1,"min":6.0,"max":10.0,"obs":10.0},{"date":"2026-03-14","produit":"prune_cythere","prix":3.2,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-03-14","produit":"ramboutan","prix":5.7,"min":4.0,"max":7.0,"obs":6.0},{"date":"2026-03-14","produit":"sorossi","prix":4.2,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-03-14","produit":"tomate","prix":5.9,"min":4.0,"max":9.0,"obs":5.0},{"date":"2026-03-21","produit":"ananas","prix":4.8},{"date":"2026-03-21","produit":"aubergine","prix":2.9},{"date":"2026-03-21","produit":"avocat","prix":5.6},{"date":"2026-03-21","produit":"bacove_beurre","prix":3.1},{"date":"2026-03-21","produit":"bacove_pomme","prix":2.8},{"date":"2026-03-21","produit":"bacove_vert","prix":2.0},{"date":"2026-03-21","produit":"banane_cuire","prix":3.8},{"date":"2026-03-21","produit":"bredes","prix":6.5},{"date":"2026-03-21","produit":"chadeque","prix":2.9},{"date":"2026-03-21","produit":"chou","prix":3.9},{"date":"2026-03-21","produit":"chou_chinois","prix":4.2},{"date":"2026-03-21","produit":"christophine","prix":4.4},{"date":"2026-03-21","produit":"citron","prix":3.5},{"date":"2026-03-21","produit":"cive","prix":7.9},{"date":"2026-03-21","produit":"coco","prix":1.9},{"date":"2026-03-21","produit":"concombre","prix":2.1},{"date":"2026-03-21","produit":"concombre_long","prix":1.8},{"date":"2026-03-21","produit":"concombre_piquant","prix":4.0},{"date":"2026-03-21","produit":"concombre_torchon","prix":2.7},{"date":"2026-03-21","produit":"courgette","prix":5.5},{"date":"2026-03-21","produit":"dachine","prix":4.4},{"date":"2026-03-21","produit":"gingembre","prix":11.8},{"date":"2026-03-21","produit":"giraumon","prix":2.5},{"date":"2026-03-21","produit":"gombo","prix":5.4},{"date":"2026-03-21","produit":"goyave","prix":5.0},{"date":"2026-03-21","produit":"haricot","prix":3.2},{"date":"2026-03-21","produit":"haricot_vert","prix":6.1},{"date":"2026-03-21","produit":"igname","prix":4.6},{"date":"2026-03-21","produit":"igname_jaune","prix":7.0},{"date":"2026-03-21","produit":"igname_violet","prix":4.5},{"date":"2026-03-21","produit":"laitue","prix":6.5},{"date":"2026-03-21","produit":"mais","prix":5.0},{"date":"2026-03-21","produit":"mandarine","prix":4.5},{"date":"2026-03-21","produit":"mangue","prix":3.8},{"date":"2026-03-21","produit":"manioc","prix":2.3},{"date":"2026-03-21","produit":"maracudja","prix":5.0},{"date":"2026-03-21","produit":"navet","prix":2.6},{"date":"2026-03-21","produit":"orange","prix":3.6},{"date":"2026-03-21","produit":"papaye","prix":3.6},{"date":"2026-03-21","produit":"parepou","prix":4.0},{"date":"2026-03-21","produit":"pasteque","prix":1.9},{"date":"2026-03-21","produit":"patate","prix":3.8},{"date":"2026-03-21","produit":"persil","prix":18.5},{"date":"2026-03-21","produit":"pitaya","prix":6.5},{"date":"2026-03-21","produit":"poivron","prix":9.0},{"date":"2026-03-21","produit":"prune_cythere","prix":3.4},{"date":"2026-03-21","produit":"ramboutan","prix":5.3},{"date":"2026-03-21","produit":"sorossi","prix":4.1},{"date":"2026-03-21","produit":"tomate","prix":5.7},{"date":"2026-03-28","produit":"ananas","prix":4.8},{"date":"2026-03-28","produit":"aubergine","prix":2.8},{"date":"2026-03-28","produit":"avocat","prix":6.2},{"date":"2026-03-28","produit":"bacove_beurre","prix":3.1},{"date":"2026-03-28","produit":"bacove_pomme","prix":3.0},{"date":"2026-03-28","produit":"bacove_vert","prix":2.8},{"date":"2026-03-28","produit":"banane_cuire","prix":3.9},{"date":"2026-03-28","produit":"bredes","prix":6.7},{"date":"2026-03-28","produit":"chadeque","prix":3.0},{"date":"2026-03-28","produit":"chou","prix":3.7},{"date":"2026-03-28","produit":"chou_chinois","prix":4.2},{"date":"2026-03-28","produit":"christophine","prix":4.2},{"date":"2026-03-28","produit":"citron","prix":3.4},{"date":"2026-03-28","produit":"cive","prix":8.0},{"date":"2026-03-28","produit":"coco","prix":1.9},{"date":"2026-03-28","produit":"concombre","prix":2.2},{"date":"2026-03-28","produit":"concombre_long","prix":3.9},{"date":"2026-03-28","produit":"concombre_piquant","prix":8.2},{"date":"2026-03-28","produit":"concombre_torchon","prix":3.8},{"date":"2026-03-28","produit":"courgette","prix":5.5},{"date":"2026-03-28","produit":"dachine","prix":4.5},{"date":"2026-03-28","produit":"gingembre","prix":11.6},{"date":"2026-03-28","produit":"giraumon","prix":2.1},{"date":"2026-03-28","produit":"gombo","prix":5.2},{"date":"2026-03-28","produit":"goyave","prix":4.7},{"date":"2026-03-28","produit":"haricot","prix":3.4},{"date":"2026-03-28","produit":"haricot_vert","prix":6.5},{"date":"2026-03-28","produit":"igname","prix":4.4},{"date":"2026-03-28","produit":"igname_jaune","prix":7.3},{"date":"2026-03-28","produit":"igname_violet","prix":3.7},{"date":"2026-03-28","produit":"laitue","prix":8.8},{"date":"2026-03-28","produit":"mais","prix":5.0},{"date":"2026-03-28","produit":"mandarine","prix":4.6},{"date":"2026-03-28","produit":"mangue","prix":3.8},{"date":"2026-03-28","produit":"manioc","prix":2.3},{"date":"2026-03-28","produit":"maracudja","prix":5.0},{"date":"2026-03-28","produit":"navet","prix":2.3},{"date":"2026-03-28","produit":"orange","prix":3.9},{"date":"2026-03-28","produit":"papaye","prix":3.6},{"date":"2026-03-28","produit":"parepou","prix":4.0},{"date":"2026-03-28","produit":"pasteque","prix":1.9},{"date":"2026-03-28","produit":"patate","prix":3.8},{"date":"2026-03-28","produit":"persil","prix":17.9},{"date":"2026-03-28","produit":"pitaya","prix":7.3},{"date":"2026-03-28","produit":"poivron","prix":8.8},{"date":"2026-03-28","produit":"prune_cythere","prix":3.3},{"date":"2026-03-28","produit":"ramboutan","prix":5.1},{"date":"2026-03-28","produit":"sorossi","prix":4.3},{"date":"2026-03-28","produit":"tomate","prix":5.9},{"date":"2026-04-04","produit":"ananas","prix":4.8,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-04-04","produit":"aubergine","prix":2.9,"min":1.8,"max":4.0,"obs":3.0},{"date":"2026-04-04","produit":"avocat","prix":6.1,"min":5.0,"max":8.0,"obs":5.0},{"date":"2026-04-04","produit":"bacove_beurre","prix":3.3,"min":2.5,"max":6.0,"obs":3.0},{"date":"2026-04-04","produit":"bacove_pomme","prix":3.1,"min":2.0,"max":5.0,"obs":3.0},{"date":"2026-04-04","produit":"bacove_vert","prix":2.4,"min":2.0,"max":3.0,"obs":2.0},{"date":"2026-04-04","produit":"banane_cuire","prix":3.8,"min":2.5,"max":6.0,"obs":4.0},{"date":"2026-04-04","produit":"bredes","prix":7.5,"min":5.0,"max":10.0,"obs":6.0},{"date":"2026-04-04","produit":"chadeque","prix":3.0,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-04-04","produit":"chou","prix":3.7,"min":2.5,"max":6.0,"obs":3.0},{"date":"2026-04-04","produit":"chou_chinois","prix":4.4,"min":4.0,"max":5.5,"obs":4.0},{"date":"2026-04-04","produit":"christophine","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-04-04","produit":"citron","prix":3.4,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-04-04","produit":"cive","prix":10.2,"min":8.0,"max":15.0,"obs":10.0},{"date":"2026-04-04","produit":"coco","prix":1.9,"min":1.5,"max":2.0,"obs":2.0},{"date":"2026-04-04","produit":"concombre","prix":2.3,"min":1.5,"max":3.5,"obs":2.0},{"date":"2026-04-04","produit":"concombre_long","prix":3.8,"min":2.0,"max":5.0,"obs":4.0},{"date":"2026-04-04","produit":"concombre_piquant","prix":8.7,"min":3.0,"max":15.0,"obs":10.0},{"date":"2026-04-04","produit":"concombre_torchon","prix":3.2,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-04-04","produit":"courgette","prix":5.3,"min":5.0,"max":6.0,"obs":5.0},{"date":"2026-04-04","produit":"dachine","prix":4.5,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-04-04","produit":"gingembre","prix":11.5,"min":8.0,"max":15.0,"obs":10.0},{"date":"2026-04-04","produit":"giraumon","prix":2.2,"min":1.3,"max":3.5,"obs":2.0},{"date":"2026-04-04","produit":"gombo","prix":5.2,"min":4.0,"max":8.0,"obs":5.0},{"date":"2026-04-04","produit":"goyave","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-04-04","produit":"haricot","prix":3.4,"min":3.0,"max":4.0,"obs":3.0},{"date":"2026-04-04","produit":"haricot_vert","prix":6.8,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-04-04","produit":"igname","prix":4.5,"min":3.5,"max":5.0,"obs":5.0},{"date":"2026-04-04","produit":"igname_jaune","prix":7.0,"min":7.0,"max":7.0,"obs":7.0},{"date":"2026-04-04","produit":"igname_violet","prix":4.2,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-04-04","produit":"laitue","prix":9.4,"min":5.0,"max":12.0,"obs":10.0},{"date":"2026-04-04","produit":"mais","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-04-04","produit":"mandarine","prix":4.8,"min":3.5,"max":6.0,"obs":5.0},{"date":"2026-04-04","produit":"mangue","prix":3.5,"min":3.0,"max":4.0,"obs":3.5},{"date":"2026-04-04","produit":"manioc","prix":2.3,"min":2.0,"max":3.0,"obs":2.0},{"date":"2026-04-04","produit":"maracudja","prix":4.8,"min":4.0,"max":7.0,"obs":4.0},{"date":"2026-04-04","produit":"navet","prix":2.3,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-04-04","produit":"orange","prix":3.9,"min":3.0,"max":5.0,"obs":3.0},{"date":"2026-04-04","produit":"oseille","prix":3.7,"min":2.5,"max":7.0,"obs":3.0},{"date":"2026-04-04","produit":"packchoi","prix":4.4,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-04-04","produit":"papaye","prix":3.5,"min":2.5,"max":5.0,"obs":3.5},{"date":"2026-04-04","produit":"parepou","prix":3.7,"min":2.5,"max":5.5,"obs":3.5},{"date":"2026-04-04","produit":"pasteque","prix":1.9,"min":1.3,"max":2.0,"obs":2.0},{"date":"2026-04-04","produit":"patate","prix":3.9,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-04-04","produit":"persil","prix":18.9,"min":12.5,"max":25.0,"obs":20.0},{"date":"2026-04-04","produit":"piment","prix":9.6,"min":6.0,"max":12.0,"obs":10.0},{"date":"2026-04-04","produit":"piment_veg","prix":8.5,"min":5.0,"max":12.0,"obs":10.0},{"date":"2026-04-04","produit":"pitaya","prix":7.1,"min":6.0,"max":8.0,"obs":7.0},{"date":"2026-04-04","produit":"poivron","prix":8.9,"min":7.0,"max":10.0,"obs":10.0},{"date":"2026-04-04","produit":"prune_cythere","prix":3.3,"min":3.0,"max":3.5,"obs":3.0},{"date":"2026-04-04","produit":"ramboutan","prix":5.0,"min":3.0,"max":6.0,"obs":5.0},{"date":"2026-04-04","produit":"sorossi","prix":4.2,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-04-04","produit":"tomate","prix":6.0,"min":4.0,"max":10.0,"obs":5.0},{"date":"2026-04-11","produit":"ananas","prix":4.7},{"date":"2026-04-11","produit":"aubergine","prix":3.1},{"date":"2026-04-11","produit":"avocat","prix":5.7},{"date":"2026-04-11","produit":"bacove_beurre","prix":3.1},{"date":"2026-04-11","produit":"bacove_pomme","prix":3.0},{"date":"2026-04-11","produit":"bacove_vert","prix":2.4},{"date":"2026-04-11","produit":"banane_cuire","prix":3.9},{"date":"2026-04-11","produit":"bredes","prix":6.0},{"date":"2026-04-11","produit":"chadeque","prix":2.9},{"date":"2026-04-11","produit":"chou","prix":3.8},{"date":"2026-04-11","produit":"chou_chinois","prix":4.4},{"date":"2026-04-11","produit":"christophine","prix":4.6},{"date":"2026-04-11","produit":"citron","prix":3.4},{"date":"2026-04-11","produit":"cive","prix":10.1},{"date":"2026-04-11","produit":"coco","prix":1.9},{"date":"2026-04-11","produit":"concombre","prix":2.3},{"date":"2026-04-11","produit":"concombre_long","prix":2.5},{"date":"2026-04-11","produit":"concombre_piquant","prix":4.0},{"date":"2026-04-11","produit":"concombre_torchon","prix":4.0},{"date":"2026-04-11","produit":"courgette","prix":5.3},{"date":"2026-04-11","produit":"dachine","prix":4.6},{"date":"2026-04-11","produit":"gingembre","prix":11.6},{"date":"2026-04-11","produit":"giraumon","prix":2.3},{"date":"2026-04-11","produit":"gombo","prix":6.2},{"date":"2026-04-11","produit":"haricot","prix":3.5},{"date":"2026-04-11","produit":"haricot_vert","prix":6.3},{"date":"2026-04-11","produit":"igname","prix":4.5},{"date":"2026-04-11","produit":"igname_jaune","prix":7.4},{"date":"2026-04-11","produit":"igname_violet","prix":4.2},{"date":"2026-04-11","produit":"laitue","prix":8.7},{"date":"2026-04-11","produit":"mais","prix":5.1},{"date":"2026-04-11","produit":"mandarine","prix":4.6},{"date":"2026-04-11","produit":"mangue","prix":3.7},{"date":"2026-04-11","produit":"manioc","prix":2.3},{"date":"2026-04-11","produit":"maracudja","prix":5.2},{"date":"2026-04-11","produit":"navet","prix":2.4},{"date":"2026-04-11","produit":"orange","prix":3.8},{"date":"2026-04-11","produit":"papaye","prix":3.5},{"date":"2026-04-11","produit":"parepou","prix":4.0},{"date":"2026-04-11","produit":"pasteque","prix":1.9},{"date":"2026-04-11","produit":"patate","prix":3.9},{"date":"2026-04-11","produit":"persil","prix":19.2},{"date":"2026-04-11","produit":"pitaya","prix":6.3},{"date":"2026-04-11","produit":"poivron","prix":8.3},{"date":"2026-04-11","produit":"prune_cythere","prix":3.4},{"date":"2026-04-11","produit":"ramboutan","prix":5.2},{"date":"2026-04-11","produit":"sorossi","prix":4.3},{"date":"2026-04-11","produit":"tomate","prix":5.9},{"date":"2026-04-18","produit":"ananas","prix":4.6},{"date":"2026-04-18","produit":"aubergine","prix":3.1},{"date":"2026-04-18","produit":"avocat","prix":5.5},{"date":"2026-04-18","produit":"bacove_beurre","prix":3.1},{"date":"2026-04-18","produit":"bacove_pomme","prix":2.9},{"date":"2026-04-18","produit":"bacove_vert","prix":2.1},{"date":"2026-04-18","produit":"banane_cuire","prix":3.8},{"date":"2026-04-18","produit":"bredes","prix":6.1},{"date":"2026-04-18","produit":"chadeque","prix":2.8},{"date":"2026-04-18","produit":"chou","prix":3.7},{"date":"2026-04-18","produit":"chou_chinois","prix":4.2},{"date":"2026-04-18","produit":"christophine","prix":4.7},{"date":"2026-04-18","produit":"citron","prix":3.4},{"date":"2026-04-18","produit":"cive","prix":9.7},{"date":"2026-04-18","produit":"coco","prix":1.9},{"date":"2026-04-18","produit":"concombre","prix":2.3},{"date":"2026-04-18","produit":"concombre_long","prix":1.8},{"date":"2026-04-18","produit":"concombre_piquant","prix":3.0},{"date":"2026-04-18","produit":"concombre_torchon","prix":4.0},{"date":"2026-04-18","produit":"courgette","prix":4.4},{"date":"2026-04-18","produit":"dachine","prix":4.3},{"date":"2026-04-18","produit":"gingembre","prix":10.4},{"date":"2026-04-18","produit":"giraumon","prix":2.6},{"date":"2026-04-18","produit":"gombo","prix":5.9},{"date":"2026-04-18","produit":"haricot","prix":3.5},{"date":"2026-04-18","produit":"haricot_vert","prix":6.4},{"date":"2026-04-18","produit":"igname","prix":4.7},{"date":"2026-04-18","produit":"igname_jaune","prix":7.7},{"date":"2026-04-18","produit":"igname_violet","prix":4.3},{"date":"2026-04-18","produit":"laitue","prix":8.5},{"date":"2026-04-18","produit":"mais","prix":5.1},{"date":"2026-04-18","produit":"mandarine","prix":4.8},{"date":"2026-04-18","produit":"mangue","prix":3.8},{"date":"2026-04-18","produit":"manioc","prix":2.4},{"date":"2026-04-18","produit":"maracudja","prix":4.9},{"date":"2026-04-18","produit":"navet","prix":2.4},{"date":"2026-04-18","produit":"orange","prix":3.8},{"date":"2026-04-18","produit":"papaye","prix":3.5},{"date":"2026-04-18","produit":"parepou","prix":4.1},{"date":"2026-04-18","produit":"pasteque","prix":2.0},{"date":"2026-04-18","produit":"patate","prix":3.8},{"date":"2026-04-18","produit":"persil","prix":19.9},{"date":"2026-04-18","produit":"pitaya","prix":6.1},{"date":"2026-04-18","produit":"poivron","prix":8.7},{"date":"2026-04-18","produit":"prune_cythere","prix":3.5},{"date":"2026-04-18","produit":"ramboutan","prix":5.3},{"date":"2026-04-18","produit":"sorossi","prix":4.3},{"date":"2026-04-18","produit":"tomate","prix":5.7},{"date":"2026-04-25","produit":"ananas","prix":4.3,"min":3.5,"max":5.5,"obs":4.0},{"date":"2026-04-25","produit":"aubergine","prix":3.2,"min":2.0,"max":4.5,"obs":3.0},{"date":"2026-04-25","produit":"avocat","prix":5.6,"min":4.5,"max":8.0,"obs":6.0},{"date":"2026-04-25","produit":"bacove_beurre","prix":3.1,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-04-25","produit":"bacove_pomme","prix":3.0,"min":2.0,"max":4.5,"obs":3.0},{"date":"2026-04-25","produit":"bacove_vert","prix":2.5,"min":2.0,"max":2.8,"obs":2.8},{"date":"2026-04-25","produit":"banane_cuire","prix":3.9,"min":3.0,"max":6.0,"obs":3.5},{"date":"2026-04-25","produit":"bredes","prix":5.6,"min":5.0,"max":8.0,"obs":5.0},{"date":"2026-04-25","produit":"chadeque","prix":2.8,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-04-25","produit":"chou","prix":3.7,"min":2.5,"max":6.0,"obs":3.5},{"date":"2026-04-25","produit":"chou_chinois","prix":4.2,"min":4.0,"max":5.5,"obs":4.0},{"date":"2026-04-25","produit":"christophine","prix":4.8,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-04-25","produit":"citron","prix":3.7,"min":2.0,"max":4.5,"obs":2.5},{"date":"2026-04-25","produit":"cive","prix":8.9,"min":7.0,"max":14.0,"obs":7.0},{"date":"2026-04-25","produit":"coco","prix":1.9,"min":1.5,"max":2.0,"obs":2.0},{"date":"2026-04-25","produit":"concombre","prix":2.3,"min":1.3,"max":3.0,"obs":2.5},{"date":"2026-04-25","produit":"concombre_long","prix":1.6,"min":1.0,"max":2.0,"obs":1.5},{"date":"2026-04-25","produit":"concombre_piquant","prix":2.8,"min":1.5,"max":5.0,"obs":3.0},{"date":"2026-04-25","produit":"concombre_torchon","prix":4.0},{"date":"2026-04-25","produit":"courgette","prix":4.3,"min":4.0,"max":5.0,"obs":4.0},{"date":"2026-04-25","produit":"dachine","prix":4.3,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-04-25","produit":"gingembre","prix":10.9,"min":7.5,"max":15.0,"obs":10.0},{"date":"2026-04-25","produit":"giraumon","prix":2.3,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-04-25","produit":"gombo","prix":5.7,"min":4.0,"max":8.0,"obs":5.0},{"date":"2026-04-25","produit":"haricot","prix":3.4,"min":2.5,"max":4.0,"obs":3.7},{"date":"2026-04-25","produit":"haricot_vert","prix":6.1,"min":6.0,"max":7.0,"obs":6.0},{"date":"2026-04-25","produit":"igname","prix":4.4,"min":3.3,"max":6.0,"obs":3.5},{"date":"2026-04-25","produit":"igname_jaune","prix":7.9,"min":7.0,"max":8.5,"obs":7.0},{"date":"2026-04-25","produit":"igname_violet","prix":3.5,"min":3.5,"max":3.5,"obs":3.5},{"date":"2026-04-25","produit":"laitue","prix":8.9,"min":6.0,"max":12.0,"obs":8.0},{"date":"2026-04-25","produit":"mais","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-04-25","produit":"mandarine","prix":4.6,"min":3.5,"max":5.0,"obs":4.5},{"date":"2026-04-25","produit":"mangue","prix":3.5,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-04-25","produit":"manioc","prix":2.3,"min":1.8,"max":3.0,"obs":2.5},{"date":"2026-04-25","produit":"maracudja","prix":5.0,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-04-25","produit":"navet","prix":2.8,"min":2.0,"max":4.0,"obs":3.0},{"date":"2026-04-25","produit":"orange","prix":3.7,"min":3.0,"max":4.5,"obs":4.0},{"date":"2026-04-25","produit":"oseille","prix":3.3,"min":2.5,"max":6.0,"obs":3.0},{"date":"2026-04-25","produit":"packchoi","prix":4.3,"min":4.0,"max":5.5,"obs":4.0},{"date":"2026-04-25","produit":"papaye","prix":3.5,"min":2.5,"max":5.0,"obs":3.5},{"date":"2026-04-25","produit":"parepou","prix":4.0,"min":3.0,"max":4.0,"obs":4.0},{"date":"2026-04-25","produit":"pasteque","prix":2.0,"min":2.0,"max":2.0,"obs":2.0},{"date":"2026-04-25","produit":"patate","prix":3.7,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-04-25","produit":"persil","prix":19.5,"min":14.3,"max":25.0,"obs":20.0},{"date":"2026-04-25","produit":"piment","prix":8.7,"min":5.0,"max":12.0,"obs":10.0},{"date":"2026-04-25","produit":"piment_veg","prix":8.0,"min":5.0,"max":12.0,"obs":10.0},{"date":"2026-04-25","produit":"pitaya","prix":5.7,"min":4.5,"max":8.0,"obs":5.0},{"date":"2026-04-25","produit":"poivron","prix":8.8,"min":8.0,"max":10.0,"obs":8.0},{"date":"2026-04-25","produit":"prune_cythere","prix":3.3,"min":3.0,"max":3.5,"obs":3.5},{"date":"2026-04-25","produit":"ramboutan","prix":5.4,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-04-25","produit":"sorossi","prix":4.3,"min":2.5,"max":6.0,"obs":4.0},{"date":"2026-04-25","produit":"tomate","prix":6.0,"min":4.8,"max":10.0,"obs":5.0},{"date":"2026-08-29","produit":"ananas","prix":4.9},{"date":"2026-08-29","produit":"aubergine","prix":3.3},{"date":"2026-08-29","produit":"avocat","prix":5.8},{"date":"2026-08-29","produit":"bacove_beurre","prix":3.1},{"date":"2026-08-29","produit":"bacove_pomme","prix":3.0},{"date":"2026-08-29","produit":"bacove_vert","prix":2.1},{"date":"2026-08-29","produit":"banane_cuire","prix":3.8},{"date":"2026-08-29","produit":"bredes","prix":5.9},{"date":"2026-08-29","produit":"chadeque","prix":2.7},{"date":"2026-08-29","produit":"chou","prix":4.8},{"date":"2026-08-29","produit":"chou_chinois","prix":4.7},{"date":"2026-08-29","produit":"christophine","prix":4.8},{"date":"2026-08-29","produit":"citron","prix":4.5},{"date":"2026-08-29","produit":"cive","prix":12.6},{"date":"2026-08-29","produit":"coco","prix":1.4},{"date":"2026-08-29","produit":"concombre","prix":2.4},{"date":"2026-08-29","produit":"concombre_long","prix":2.6},{"date":"2026-08-29","produit":"concombre_piquant","prix":4.3},{"date":"2026-08-29","produit":"concombre_torchon","prix":3.9},{"date":"2026-08-29","produit":"courgette","prix":5.3},{"date":"2026-08-29","produit":"dachine","prix":4.4},{"date":"2026-08-29","produit":"gingembre","prix":9.6},{"date":"2026-08-29","produit":"giraumon","prix":2.9},{"date":"2026-08-29","produit":"gombo","prix":6.2},{"date":"2026-08-29","produit":"haricot","prix":3.5},{"date":"2026-08-29","produit":"haricot_vert","prix":6.5},{"date":"2026-08-29","produit":"igname","prix":4.3},{"date":"2026-08-29","produit":"igname_jaune","prix":6.8},{"date":"2026-08-29","produit":"igname_violet","prix":3.9},{"date":"2026-08-29","produit":"laitue","prix":8.5},{"date":"2026-08-29","produit":"mais","prix":5.0},{"date":"2026-08-29","produit":"mandarine","prix":4.5},{"date":"2026-08-29","produit":"mangue","prix":4.5},{"date":"2026-08-29","produit":"manioc","prix":2.7},{"date":"2026-08-29","produit":"maracudja","prix":5.2},{"date":"2026-08-29","produit":"melon","prix":4.5},{"date":"2026-08-29","produit":"navet","prix":3.0},{"date":"2026-08-29","produit":"orange","prix":3.7},{"date":"2026-08-29","produit":"papaye","prix":3.9},{"date":"2026-08-29","produit":"pasteque","prix":1.9},{"date":"2026-08-29","produit":"patate","prix":3.8},{"date":"2026-08-29","produit":"persil","prix":21.3},{"date":"2026-08-29","produit":"pitaya","prix":4.5},{"date":"2026-08-29","produit":"poivron","prix":9.8},{"date":"2026-08-29","produit":"prune_cythere","prix":3.3},{"date":"2026-08-29","produit":"sorossi","prix":4.3},{"date":"2026-08-29","produit":"tayove","prix":7.3},{"date":"2026-08-29","produit":"tomate","prix":5.9},{"date":"2026-09-05","produit":"ananas","prix":4.8},{"date":"2026-09-05","produit":"aubergine","prix":3.3},{"date":"2026-09-05","produit":"avocat","prix":6.1},{"date":"2026-09-05","produit":"bacove_beurre","prix":3.3},{"date":"2026-09-05","produit":"bacove_pomme","prix":3.0},{"date":"2026-09-05","produit":"bacove_vert","prix":2.5},{"date":"2026-09-05","produit":"banane_cuire","prix":4.0},{"date":"2026-09-05","produit":"bredes","prix":6.0},{"date":"2026-09-05","produit":"chadeque","prix":2.7},{"date":"2026-09-05","produit":"chou","prix":5.0},{"date":"2026-09-05","produit":"chou_chinois","prix":4.5},{"date":"2026-09-05","produit":"christophine","prix":3.9},{"date":"2026-09-05","produit":"citron","prix":5.1},{"date":"2026-09-05","produit":"cive","prix":14.4},{"date":"2026-09-05","produit":"coco","prix":1.4},{"date":"2026-09-05","produit":"concombre","prix":2.5},{"date":"2026-09-05","produit":"concombre_long","prix":2.6},{"date":"2026-09-05","produit":"concombre_piquant","prix":4.5},{"date":"2026-09-05","produit":"concombre_torchon","prix":3.3},{"date":"2026-09-05","produit":"courgette","prix":5.0},{"date":"2026-09-05","produit":"dachine","prix":4.5},{"date":"2026-09-05","produit":"gingembre","prix":10.9},{"date":"2026-09-05","produit":"giraumon","prix":3.0},{"date":"2026-09-05","produit":"gombo","prix":6.2},{"date":"2026-09-05","produit":"haricot","prix":3.6},{"date":"2026-09-05","produit":"haricot_vert","prix":6.0},{"date":"2026-09-05","produit":"igname","prix":4.4},{"date":"2026-09-05","produit":"igname_jaune","prix":6.3},{"date":"2026-09-05","produit":"igname_violet","prix":4.8},{"date":"2026-09-05","produit":"laitue","prix":8.1},{"date":"2026-09-05","produit":"mais","prix":5.8},{"date":"2026-09-05","produit":"mandarine","prix":4.3},{"date":"2026-09-05","produit":"mangue","prix":4.5},{"date":"2026-09-05","produit":"manioc","prix":2.7},{"date":"2026-09-05","produit":"maracudja","prix":5.6},{"date":"2026-09-05","produit":"melon","prix":4.3},{"date":"2026-09-05","produit":"navet","prix":2.7},{"date":"2026-09-05","produit":"orange","prix":4.0},{"date":"2026-09-05","produit":"papaye","prix":4.0},{"date":"2026-09-05","produit":"pasteque","prix":2.0},{"date":"2026-09-05","produit":"patate","prix":3.8},{"date":"2026-09-05","produit":"persil","prix":21.0},{"date":"2026-09-05","produit":"pitaya","prix":5.1},{"date":"2026-09-05","produit":"poivron","prix":9.2},{"date":"2026-09-05","produit":"prune_cythere","prix":3.6},{"date":"2026-09-05","produit":"sorossi","prix":4.5},{"date":"2026-09-05","produit":"tayove","prix":7.0},{"date":"2026-09-05","produit":"tomate","prix":6.5},{"date":"2026-09-12","produit":"ananas","prix":4.7,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-09-12","produit":"aubergine","prix":3.5,"min":2.5,"max":5.0,"obs":3.0},{"date":"2026-09-12","produit":"avocat","prix":5.5,"min":3.8,"max":8.0,"obs":5.0},{"date":"2026-09-12","produit":"bacove_beurre","prix":3.4,"min":2.5,"max":4.5,"obs":3.5},{"date":"2026-09-12","produit":"bacove_pomme","prix":3.1,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-09-12","produit":"bacove_vert","prix":2.3,"min":2.0,"max":2.5,"obs":2.5},{"date":"2026-09-12","produit":"banane_cuire","prix":4.0,"min":2.8,"max":6.0,"obs":3.5},{"date":"2026-09-12","produit":"bredes","prix":6.2,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-09-12","produit":"chadeque","prix":2.6,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-09-12","produit":"chou","prix":5.0,"min":3.5,"max":7.0,"obs":4.5},{"date":"2026-09-12","produit":"chou_chinois","prix":4.8,"min":4.0,"max":5.5,"obs":5.0},{"date":"2026-09-12","produit":"christophine","prix":4.4,"min":4.0,"max":5.0,"obs":4.0},{"date":"2026-09-12","produit":"citron","prix":7.2,"min":4.8,"max":10.0,"obs":6.0},{"date":"2026-09-12","produit":"cive","prix":12.0,"min":8.0,"max":15.0,"obs":15.0},{"date":"2026-09-12","produit":"coco","prix":1.4,"min":0.5,"max":2.5,"obs":1.0},{"date":"2026-09-12","produit":"concombre","prix":2.6,"min":1.5,"max":4.0,"obs":2.5},{"date":"2026-09-12","produit":"concombre_long","prix":2.7,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-09-12","produit":"concombre_piquant","prix":4.1,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-09-12","produit":"concombre_torchon","prix":4.0},{"date":"2026-09-12","produit":"corossol","prix":8.0,"min":8.0,"max":8.0,"obs":8.0},{"date":"2026-09-12","produit":"courgette","prix":5.2,"min":3.5,"max":6.0,"obs":5.0},{"date":"2026-09-12","produit":"dachine","prix":4.5,"min":3.0,"max":6.0,"obs":4.5},{"date":"2026-09-12","produit":"gingembre","prix":9.8,"min":7.0,"max":15.0,"obs":8.0},{"date":"2026-09-12","produit":"giraumon","prix":2.9,"min":2.5,"max":4.5,"obs":2.5},{"date":"2026-09-12","produit":"gombo","prix":6.4,"min":5.0,"max":8.0,"obs":7.0},{"date":"2026-09-12","produit":"haricot","prix":3.6,"min":3.0,"max":4.0,"obs":3.5},{"date":"2026-09-12","produit":"haricot_vert","prix":6.2,"min":6.0,"max":7.0,"obs":6.0},{"date":"2026-09-12","produit":"igname","prix":4.1,"min":3.0,"max":4.5,"obs":4.0},{"date":"2026-09-12","produit":"igname_jaune","prix":8.0,"min":8.0,"max":8.0,"obs":8.0},{"date":"2026-09-12","produit":"igname_violet","prix":4.6,"min":3.0,"max":6.0,"obs":5.0},{"date":"2026-09-12","produit":"laitue","prix":11.1,"min":6.0,"max":15.0,"obs":13.0},{"date":"2026-09-12","produit":"mais","prix":5.5,"min":5.0,"max":6.0,"obs":6.0},{"date":"2026-09-12","produit":"mandarine","prix":4.2,"min":2.8,"max":6.0,"obs":3.5},{"date":"2026-09-12","produit":"mangue","prix":4.2,"min":3.5,"max":4.8,"obs":4.0},{"date":"2026-09-12","produit":"manioc","prix":2.7,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-09-12","produit":"maracudja","prix":5.0,"min":4.0,"max":7.0,"obs":4.5},{"date":"2026-09-12","produit":"melon","prix":4.7,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-09-12","produit":"navet","prix":2.7,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-09-12","produit":"orange","prix":3.8,"min":2.8,"max":5.0,"obs":3.0},{"date":"2026-09-12","produit":"oseille","prix":5.7,"min":4.0,"max":7.0,"obs":6.0},{"date":"2026-09-12","produit":"packchoi","prix":4.6,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-09-12","produit":"papaye","prix":3.8,"min":2.5,"max":5.5,"obs":4.0},{"date":"2026-09-12","produit":"pasteque","prix":2.1,"min":1.5,"max":2.5,"obs":2.0},{"date":"2026-09-12","produit":"patate","prix":4.0,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-09-12","produit":"persil","prix":22.0,"min":15.4,"max":30.0,"obs":25.0},{"date":"2026-09-12","produit":"piment","prix":12.7,"min":10.0,"max":18.0,"obs":10.0},{"date":"2026-09-12","produit":"piment_veg","prix":14.9,"min":10.0,"max":20.0,"obs":18.0},{"date":"2026-09-12","produit":"pitaya","prix":5.8,"min":5.0,"max":6.0,"obs":6.0},{"date":"2026-09-12","produit":"poivron","prix":9.6,"min":6.0,"max":14.0,"obs":8.0},{"date":"2026-09-12","produit":"prune_cythere","prix":3.5,"min":3.0,"max":4.0,"obs":3.0},{"date":"2026-09-12","produit":"sorossi","prix":4.5,"min":3.5,"max":6.5,"obs":4.0},{"date":"2026-09-12","produit":"tayove","prix":7.4,"min":6.0,"max":9.0,"obs":7.0},{"date":"2026-09-12","produit":"tomate","prix":6.3,"min":3.5,"max":10.0,"obs":5.0},{"date":"2026-09-19","produit":"ananas","prix":4.8,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-09-19","produit":"aubergine","prix":3.2,"min":2.0,"max":5.0,"obs":3.5},{"date":"2026-09-19","produit":"avocat","prix":5.0,"min":4.0,"max":6.0,"obs":4.5},{"date":"2026-09-19","produit":"bacove_beurre","prix":3.3,"min":2.0,"max":4.5,"obs":3.5},{"date":"2026-09-19","produit":"bacove_pomme","prix":3.0,"min":2.0,"max":4.5,"obs":3.0},{"date":"2026-09-19","produit":"bacove_vert","prix":2.7,"min":2.0,"max":3.5,"obs":2.0},{"date":"2026-09-19","produit":"banane_cuire","prix":3.8,"min":2.5,"max":5.5,"obs":3.5},{"date":"2026-09-19","produit":"bredes","prix":6.1,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-09-19","produit":"chadeque","prix":2.9,"min":2.5,"max":3.5,"obs":2.5},{"date":"2026-09-19","produit":"chou","prix":4.8,"min":3.0,"max":6.0,"obs":5.0},{"date":"2026-09-19","produit":"chou_chinois","prix":4.7,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-09-19","produit":"christophine","prix":4.2,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-09-19","produit":"citron","prix":6.7,"min":3.5,"max":10.0,"obs":6.0},{"date":"2026-09-19","produit":"cive","prix":12.1,"min":8.0,"max":15.0,"obs":10.0},{"date":"2026-09-19","produit":"coco","prix":1.5,"min":1.0,"max":2.0,"obs":1.5},{"date":"2026-09-19","produit":"concombre","prix":2.3,"min":1.8,"max":3.0,"obs":2.0},{"date":"2026-09-19","produit":"concombre_long","prix":2.5,"min":2.0,"max":3.5,"obs":2.0},{"date":"2026-09-19","produit":"concombre_piquant","prix":3.5,"min":1.5,"max":5.5,"obs":4.0},{"date":"2026-09-19","produit":"concombre_torchon","prix":3.9,"min":3.5,"max":4.0,"obs":3.5},{"date":"2026-09-19","produit":"corossol","prix":8.0,"min":8.0,"max":8.0,"obs":8.0},{"date":"2026-09-19","produit":"courgette","prix":5.1,"min":4.0,"max":7.0,"obs":5.0},{"date":"2026-09-19","produit":"dachine","prix":4.4,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-09-19","produit":"gingembre","prix":10.1,"min":7.0,"max":15.0,"obs":7.0},{"date":"2026-09-19","produit":"giraumon","prix":3.0,"min":2.5,"max":4.0,"obs":2.5},{"date":"2026-09-19","produit":"gombo","prix":6.2,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-09-19","produit":"goyave","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-09-19","produit":"haricot","prix":3.4,"min":3.0,"max":4.0,"obs":3.0},{"date":"2026-09-19","produit":"haricot_vert","prix":6.5,"min":6.0,"max":8.0,"obs":6.0},{"date":"2026-09-19","produit":"igname","prix":4.5,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-09-19","produit":"igname_jaune","prix":7.4,"min":7.0,"max":8.0,"obs":7.0},{"date":"2026-09-19","produit":"igname_violet","prix":4.5,"min":3.0,"max":5.0,"obs":5.0},{"date":"2026-09-19","produit":"laitue","prix":12.4,"min":8.0,"max":15.0,"obs":15.0},{"date":"2026-09-19","produit":"mais","prix":5.6,"min":5.0,"max":6.0,"obs":6.0},{"date":"2026-09-19","produit":"mandarine","prix":4.0,"min":3.0,"max":5.5,"obs":3.0},{"date":"2026-09-19","produit":"mangue","prix":3.9,"min":2.5,"max":5.0,"obs":4.0},{"date":"2026-09-19","produit":"manioc","prix":2.9,"min":2.0,"max":3.5,"obs":3.0},{"date":"2026-09-19","produit":"maracudja","prix":5.0,"min":4.0,"max":7.0,"obs":5.0},{"date":"2026-09-19","produit":"melon","prix":5.2,"min":3.5,"max":6.5,"obs":5.0},{"date":"2026-09-19","produit":"navet","prix":2.7,"min":2.0,"max":4.0,"obs":2.5},{"date":"2026-09-19","produit":"orange","prix":3.5,"min":2.5,"max":4.5,"obs":3.5},{"date":"2026-09-19","produit":"oseille","prix":5.2,"min":4.0,"max":7.0,"obs":4.0},{"date":"2026-09-19","produit":"packchoi","prix":4.7,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-09-19","produit":"papaye","prix":3.8,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-09-19","produit":"pasteque","prix":1.8,"min":1.0,"max":2.5,"obs":2.0},{"date":"2026-09-19","produit":"patate","prix":3.9,"min":3.0,"max":4.8,"obs":3.5},{"date":"2026-09-19","produit":"persil","prix":23.0,"min":16.7,"max":28.0,"obs":25.0},{"date":"2026-09-19","produit":"piment","prix":14.0,"min":10.0,"max":18.0,"obs":15.0},{"date":"2026-09-19","produit":"piment_veg","prix":14.6,"min":10.0,"max":18.0,"obs":15.0},{"date":"2026-09-19","produit":"pitaya","prix":4.0,"min":3.0,"max":6.0,"obs":3.5},{"date":"2026-09-19","produit":"poivron","prix":9.1,"min":5.0,"max":13.0,"obs":10.0},{"date":"2026-09-19","produit":"prune_cythere","prix":3.4,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-09-19","produit":"sorossi","prix":4.5,"min":3.0,"max":6.0,"obs":5.0},{"date":"2026-09-19","produit":"tayove","prix":6.8,"min":6.0,"max":7.0,"obs":7.0},{"date":"2026-09-19","produit":"tomate","prix":6.1,"min":4.0,"max":10.0,"obs":6.0},{"date":"2026-09-26","produit":"ananas","prix":4.6,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-09-26","produit":"aubergine","prix":2.9,"min":1.8,"max":5.0,"obs":3.0},{"date":"2026-09-26","produit":"avocat","prix":5.9,"min":4.0,"max":8.0,"obs":4.5},{"date":"2026-09-26","produit":"bacove_beurre","prix":3.2,"min":2.0,"max":4.5,"obs":3.5},{"date":"2026-09-26","produit":"bacove_pomme","prix":3.1,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-09-26","produit":"bacove_vert","prix":2.0,"min":2.0,"max":2.0,"obs":2.0},{"date":"2026-09-26","produit":"banane_cuire","prix":3.5,"min":2.0,"max":6.0,"obs":3.0},{"date":"2026-09-26","produit":"bredes","prix":5.8,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-09-26","produit":"chadeque","prix":2.9,"min":2.5,"max":3.5,"obs":2.5},{"date":"2026-09-26","produit":"chou","prix":4.7,"min":3.5,"max":6.5,"obs":4.0},{"date":"2026-09-26","produit":"chou_chinois","prix":4.2,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-09-26","produit":"christophine","prix":4.4,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-09-26","produit":"citron","prix":5.8,"min":3.0,"max":8.0,"obs":8.0},{"date":"2026-09-26","produit":"cive","prix":13.3,"min":10.0,"max":15.0,"obs":15.0},{"date":"2026-09-26","produit":"coco","prix":1.5,"min":1.0,"max":2.0,"obs":1.5},{"date":"2026-09-26","produit":"concombre","prix":2.3,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-09-26","produit":"concombre_long","prix":2.9,"min":2.5,"max":3.0,"obs":3.0},{"date":"2026-09-26","produit":"concombre_piquant","prix":3.9,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-09-26","produit":"concombre_torchon","prix":4.0},{"date":"2026-09-26","produit":"courgette","prix":5.0,"min":4.0,"max":6.5,"obs":5.0},{"date":"2026-09-26","produit":"dachine","prix":4.3,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-09-26","produit":"gingembre","prix":10.3,"min":7.0,"max":15.0,"obs":10.0},{"date":"2026-09-26","produit":"giraumon","prix":2.8,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-09-26","produit":"gombo","prix":5.9,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-09-26","produit":"haricot","prix":3.3,"min":3.0,"max":3.7,"obs":3.0},{"date":"2026-09-26","produit":"haricot_vert","prix":5.9,"min":5.0,"max":7.0,"obs":6.0},{"date":"2026-09-26","produit":"igname","prix":4.5,"min":4.0,"max":5.0,"obs":4.0},{"date":"2026-09-26","produit":"igname_jaune","prix":7.2,"min":6.0,"max":8.0,"obs":7.0},{"date":"2026-09-26","produit":"igname_violet","prix":4.5,"min":4.0,"max":5.0,"obs":4.0},{"date":"2026-09-26","produit":"laitue","prix":11.9,"min":8.0,"max":15.0,"obs":12.0},{"date":"2026-09-26","produit":"mais","prix":5.3,"min":5.0,"max":6.0,"obs":5.0},{"date":"2026-09-26","produit":"mandarine","prix":3.6,"min":2.0,"max":5.0,"obs":3.5},{"date":"2026-09-26","produit":"mangue","prix":3.7,"min":2.5,"max":4.5,"obs":3.5},{"date":"2026-09-26","produit":"manioc","prix":2.9,"min":2.0,"max":3.5,"obs":3.0},{"date":"2026-09-26","produit":"maracudja","prix":4.7,"min":3.0,"max":7.0,"obs":4.5},{"date":"2026-09-26","produit":"melon","prix":4.6,"min":4.0,"max":6.5,"obs":4.0},{"date":"2026-09-26","produit":"navet","prix":2.6,"min":2.0,"max":3.0,"obs":3.0},{"date":"2026-09-26","produit":"orange","prix":3.4,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-09-26","produit":"oseille","prix":5.3,"min":4.0,"max":7.0,"obs":6.0},{"date":"2026-09-26","produit":"packchoi","prix":4.6,"min":3.5,"max":5.5,"obs":5.0},{"date":"2026-09-26","produit":"papaye","prix":3.5,"min":2.3,"max":5.5,"obs":3.5},{"date":"2026-09-26","produit":"pasteque","prix":1.9,"min":1.2,"max":2.5,"obs":2.0},{"date":"2026-09-26","produit":"patate","prix":3.8,"min":3.0,"max":4.5,"obs":4.0},{"date":"2026-09-26","produit":"persil","prix":22.8,"min":16.7,"max":28.0,"obs":25.0},{"date":"2026-09-26","produit":"piment","prix":12.5,"min":8.0,"max":18.0,"obs":10.0},{"date":"2026-09-26","produit":"piment_veg","prix":12.9,"min":8.0,"max":18.0,"obs":10.0},{"date":"2026-09-26","produit":"pitaya","prix":4.1,"min":2.5,"max":6.0,"obs":4.0},{"date":"2026-09-26","produit":"poivron","prix":10.7,"min":8.0,"max":13.0,"obs":12.0},{"date":"2026-09-26","produit":"prune_cythere","prix":3.6,"min":3.0,"max":4.8,"obs":3.0},{"date":"2026-09-26","produit":"sorossi","prix":4.5,"min":3.0,"max":6.5,"obs":5.0},{"date":"2026-09-26","produit":"tayove","prix":6.5,"min":5.0,"max":7.0,"obs":7.0},{"date":"2026-09-26","produit":"tomate","prix":6.3,"min":4.0,"max":10.0,"obs":7.0},{"date":"2026-10-03","produit":"ananas","prix":5.1,"min":4.0,"max":6.5,"obs":5.0},{"date":"2026-10-03","produit":"aubergine","prix":3.0,"min":1.6,"max":5.0,"obs":3.0},{"date":"2026-10-03","produit":"avocat","prix":4.9,"min":3.5,"max":7.0,"obs":4.5},{"date":"2026-10-03","produit":"bacove_beurre","prix":3.0,"min":2.0,"max":4.0,"obs":3.0},{"date":"2026-10-03","produit":"bacove_pomme","prix":3.1,"min":2.0,"max":5.0,"obs":3.0},{"date":"2026-10-03","produit":"bacove_vert","prix":2.5,"min":2.0,"max":3.0,"obs":2.5},{"date":"2026-10-03","produit":"banane_cuire","prix":3.5,"min":2.0,"max":6.0,"obs":3.0},{"date":"2026-10-03","produit":"bredes","prix":5.9,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-10-03","produit":"chadeque","prix":2.8,"min":2.5,"max":3.5,"obs":2.5},{"date":"2026-10-03","produit":"chou","prix":4.8,"min":3.5,"max":7.0,"obs":4.0},{"date":"2026-10-03","produit":"chou_chinois","prix":4.3,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-10-03","produit":"christophine","prix":4.6,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-10-03","produit":"citron","prix":6.2,"min":3.0,"max":8.0,"obs":6.0},{"date":"2026-10-03","produit":"cive","prix":13.4,"min":10.0,"max":15.0,"obs":15.0},{"date":"2026-10-03","produit":"coco","prix":1.5,"min":1.0,"max":2.0,"obs":1.5},{"date":"2026-10-03","produit":"concombre","prix":2.2,"min":1.5,"max":3.0,"obs":2.5},{"date":"2026-10-03","produit":"concombre_long","prix":2.7,"min":2.5,"max":3.0,"obs":2.5},{"date":"2026-10-03","produit":"concombre_piquant","prix":3.7,"min":3.0,"max":5.0,"obs":3.0},{"date":"2026-10-03","produit":"concombre_torchon","prix":3.9,"min":3.5,"max":4.0,"obs":3.5},{"date":"2026-10-03","produit":"courgette","prix":4.7,"min":3.5,"max":6.5,"obs":4.0},{"date":"2026-10-03","produit":"dachine","prix":4.2,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-10-03","produit":"gingembre","prix":9.4,"min":7.0,"max":15.0,"obs":7.0},{"date":"2026-10-03","produit":"giraumon","prix":2.9,"min":2.0,"max":4.5,"obs":2.5},{"date":"2026-10-03","produit":"gombo","prix":5.3,"min":3.0,"max":7.0,"obs":5.0},{"date":"2026-10-03","produit":"haricot","prix":3.5,"min":3.0,"max":4.0,"obs":3.0},{"date":"2026-10-03","produit":"haricot_vert","prix":5.8,"min":4.0,"max":6.0,"obs":6.0},{"date":"2026-10-03","produit":"igname","prix":4.4,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-10-03","produit":"igname_jaune","prix":7.8,"min":7.0,"max":8.0,"obs":8.0},{"date":"2026-10-03","produit":"igname_violet","prix":4.2,"min":2.5,"max":5.5,"obs":4.0},{"date":"2026-10-03","produit":"laitue","prix":10.8,"min":8.0,"max":15.0,"obs":10.0},{"date":"2026-10-03","produit":"mais","prix":5.2,"min":5.0,"max":6.0,"obs":5.0},{"date":"2026-10-03","produit":"mandarine","prix":3.9,"min":2.5,"max":6.0,"obs":3.0},{"date":"2026-10-03","produit":"mangue","prix":3.9,"min":2.5,"max":5.0,"obs":3.5},{"date":"2026-10-03","produit":"manioc","prix":2.8,"min":2.0,"max":3.5,"obs":3.0},{"date":"2026-10-03","produit":"maracudja","prix":4.8,"min":4.0,"max":7.0,"obs":4.0},{"date":"2026-10-03","produit":"melon","prix":4.8,"min":4.0,"max":6.5,"obs":4.0},{"date":"2026-10-03","produit":"navet","prix":3.0},{"date":"2026-10-03","produit":"orange","prix":3.4,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-10-03","produit":"oseille","prix":4.9,"min":3.8,"max":7.0,"obs":5.0},{"date":"2026-10-03","produit":"packchoi","prix":4.5,"min":3.5,"max":5.5,"obs":4.0},{"date":"2026-10-03","produit":"papaye","prix":3.7,"min":2.5,"max":5.5,"obs":3.5},{"date":"2026-10-03","produit":"pasteque","prix":1.9,"min":1.0,"max":3.0,"obs":2.0},{"date":"2026-10-03","produit":"patate","prix":3.9,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-10-03","produit":"persil","prix":22.5,"min":15.4,"max":28.0,"obs":25.0},{"date":"2026-10-03","produit":"piment","prix":12.0,"min":10.0,"max":16.0,"obs":10.0},{"date":"2026-10-03","produit":"piment_veg","prix":13.3,"min":8.0,"max":18.0,"obs":10.0},{"date":"2026-10-03","produit":"pitaya","prix":4.6,"min":3.5,"max":7.0,"obs":4.0},{"date":"2026-10-03","produit":"poivron","prix":9.2,"min":6.0,"max":14.0,"obs":8.0},{"date":"2026-10-03","produit":"prune_cythere","prix":3.6,"min":3.0,"max":5.0,"obs":3.0},{"date":"2026-10-03","produit":"sorossi","prix":4.5,"min":3.5,"max":6.5,"obs":4.0},{"date":"2026-10-03","produit":"tomate","prix":5.8,"min":4.0,"max":10.0,"obs":4.5},{"date":"2026-10-10","produit":"ananas","prix":4.8,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-10-10","produit":"aubergine","prix":3.1,"min":1.5,"max":5.0,"obs":3.5},{"date":"2026-10-10","produit":"avocat","prix":5.1,"min":3.5,"max":8.0,"obs":4.5},{"date":"2026-10-10","produit":"bacove_beurre","prix":3.0,"min":2.5,"max":4.5,"obs":2.5},{"date":"2026-10-10","produit":"bacove_pomme","prix":3.1,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-10-10","produit":"bacove_vert","prix":2.4,"min":2.0,"max":3.0,"obs":2.0},{"date":"2026-10-10","produit":"banane_cuire","prix":3.6,"min":2.5,"max":6.0,"obs":3.5},{"date":"2026-10-10","produit":"bredes","prix":6.1,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-10-10","produit":"chadeque","prix":2.7,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-10-10","produit":"chou","prix":5.0,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-10-10","produit":"chou_chinois","prix":4.4,"min":3.5,"max":5.0,"obs":5.0},{"date":"2026-10-10","produit":"christophine","prix":4.5,"min":4.0,"max":5.0,"obs":4.5},{"date":"2026-10-10","produit":"citron","prix":7.1,"min":5.0,"max":8.0,"obs":7.0},{"date":"2026-10-10","produit":"cive","prix":14.0,"min":10.0,"max":15.0,"obs":15.0},{"date":"2026-10-10","produit":"coco","prix":1.4,"min":1.0,"max":2.0,"obs":1.5},{"date":"2026-10-10","produit":"concombre","prix":2.3,"min":1.3,"max":4.0,"obs":2.5},{"date":"2026-10-10","produit":"concombre_long","prix":2.9,"min":2.0,"max":3.5,"obs":3.5},{"date":"2026-10-10","produit":"concombre_piquant","prix":3.8,"min":2.5,"max":5.0,"obs":3.0},{"date":"2026-10-10","produit":"concombre_torchon","prix":3.4,"min":3.0,"max":4.0,"obs":3.5},{"date":"2026-10-10","produit":"courgette","prix":4.8,"min":3.0,"max":6.0,"obs":6.0},{"date":"2026-10-10","produit":"dachine","prix":4.3,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-10-10","produit":"gingembre","prix":9.5,"min":7.0,"max":13.0,"obs":10.0},{"date":"2026-10-10","produit":"giraumon","prix":2.8,"min":2.0,"max":4.5,"obs":2.5},{"date":"2026-10-10","produit":"gombo","prix":5.6,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-10-10","produit":"haricot","prix":3.4,"min":2.9,"max":4.0,"obs":4.0},{"date":"2026-10-10","produit":"haricot_vert","prix":6.3,"min":6.0,"max":8.0,"obs":6.0},{"date":"2026-10-10","produit":"igname","prix":4.3,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-10-10","produit":"igname_jaune","prix":7.8,"min":7.0,"max":8.0,"obs":8.0},{"date":"2026-10-10","produit":"igname_violet","prix":4.4,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-10-10","produit":"laitue","prix":11.3,"min":9.0,"max":15.0,"obs":12.0},{"date":"2026-10-10","produit":"mais","prix":5.0,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-10-10","produit":"mandarine","prix":3.8,"min":2.5,"max":5.5,"obs":4.0},{"date":"2026-10-10","produit":"mangue","prix":3.5,"min":2.5,"max":4.5,"obs":3.5},{"date":"2026-10-10","produit":"manioc","prix":2.9,"min":2.0,"max":3.5,"obs":3.0},{"date":"2026-10-10","produit":"maracudja","prix":4.9,"min":4.0,"max":7.0,"obs":4.5},{"date":"2026-10-10","produit":"melon","prix":4.2,"min":3.0,"max":6.5,"obs":3.5},{"date":"2026-10-10","produit":"navet","prix":2.6,"min":2.0,"max":3.0,"obs":2.5},{"date":"2026-10-10","produit":"orange","prix":3.5,"min":3.0,"max":4.0,"obs":3.5},{"date":"2026-10-10","produit":"oseille","prix":5.1,"min":3.8,"max":7.0,"obs":6.0},{"date":"2026-10-10","produit":"packchoi","prix":4.5,"min":4.0,"max":5.5,"obs":4.0},{"date":"2026-10-10","produit":"papaye","prix":3.7,"min":2.8,"max":5.5,"obs":3.5},{"date":"2026-10-10","produit":"pasteque","prix":1.9,"min":1.0,"max":3.0,"obs":2.0},{"date":"2026-10-10","produit":"patate","prix":3.9,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-10-10","produit":"persil","prix":21.6,"min":15.4,"max":28.0,"obs":25.0},{"date":"2026-10-10","produit":"piment","prix":12.7,"min":10.0,"max":18.0,"obs":10.0},{"date":"2026-10-10","produit":"piment_veg","prix":13.7,"min":10.0,"max":18.0,"obs":15.0},{"date":"2026-10-10","produit":"pitaya","prix":4.8,"min":3.0,"max":6.5,"obs":4.0},{"date":"2026-10-10","produit":"poivron","prix":8.9,"min":6.0,"max":13.0,"obs":10.0},{"date":"2026-10-10","produit":"prune_cythere","prix":3.4,"min":2.8,"max":4.0,"obs":3.0},{"date":"2026-10-10","produit":"sorossi","prix":4.5,"min":3.0,"max":6.5,"obs":4.0},{"date":"2026-10-10","produit":"tomate","prix":6.3,"min":4.0,"max":10.0,"obs":6.0},{"date":"2026-10-17","produit":"ananas","prix":4.6,"min":3.0,"max":6.5,"obs":4.0},{"date":"2026-10-17","produit":"aubergine","prix":2.9,"min":1.5,"max":5.0,"obs":3.0},{"date":"2026-10-17","produit":"avocat","prix":5.1,"min":3.5,"max":8.0,"obs":4.5},{"date":"2026-10-17","produit":"bacove_beurre","prix":3.0,"min":2.0,"max":4.0,"obs":3.0},{"date":"2026-10-17","produit":"bacove_pomme","prix":3.0,"min":2.0,"max":5.0,"obs":3.0},{"date":"2026-10-17","produit":"bacove_vert","prix":2.4,"min":2.0,"max":3.5,"obs":2.0},{"date":"2026-10-17","produit":"banane_cuire","prix":3.7,"min":2.0,"max":5.5,"obs":3.5},{"date":"2026-10-17","produit":"bredes","prix":5.8,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-10-17","produit":"chadeque","prix":2.9,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-10-17","produit":"chou","prix":5.1,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-10-17","produit":"chou_chinois","prix":4.3,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-10-17","produit":"christophine","prix":4.1,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-10-17","produit":"citron","prix":6.9,"min":5.0,"max":8.0,"obs":8.0},{"date":"2026-10-17","produit":"cive","prix":12.6,"min":8.0,"max":15.0,"obs":10.0},{"date":"2026-10-17","produit":"coco","prix":1.3,"min":1.0,"max":1.5,"obs":1.5},{"date":"2026-10-17","produit":"concombre","prix":2.2,"min":1.3,"max":3.0,"obs":2.5},{"date":"2026-10-17","produit":"concombre_long","prix":2.7,"min":2.5,"max":3.0,"obs":2.5},{"date":"2026-10-17","produit":"concombre_piquant","prix":4.0,"min":3.0,"max":5.0,"obs":3.0},{"date":"2026-10-17","produit":"concombre_torchon","prix":3.9,"min":3.5,"max":4.0,"obs":3.5},{"date":"2026-10-17","produit":"courgette","prix":4.6,"min":3.5,"max":5.8,"obs":4.5},{"date":"2026-10-17","produit":"dachine","prix":4.3,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-10-17","produit":"gingembre","prix":9.8,"min":6.0,"max":15.0,"obs":8.0},{"date":"2026-10-17","produit":"giraumon","prix":2.7,"min":2.0,"max":4.5,"obs":2.5},{"date":"2026-10-17","produit":"gombo","prix":5.8,"min":4.0,"max":8.0,"obs":5.0},{"date":"2026-10-17","produit":"haricot","prix":3.5,"min":2.9,"max":4.0,"obs":3.5},{"date":"2026-10-17","produit":"haricot_vert","prix":6.0,"min":5.5,"max":6.0,"obs":6.0},{"date":"2026-10-17","produit":"igname","prix":4.6,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-10-17","produit":"igname_jaune","prix":7.5,"min":7.0,"max":8.0,"obs":7.0},{"date":"2026-10-17","produit":"igname_violet","prix":4.4,"min":4.0,"max":5.0,"obs":4.0},{"date":"2026-10-17","produit":"laitue","prix":10.6,"min":8.0,"max":13.0,"obs":10.0},{"date":"2026-10-17","produit":"mais","prix":4.7,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-10-17","produit":"mandarine","prix":4.2,"min":3.0,"max":6.0,"obs":4.0},{"date":"2026-10-17","produit":"mangue","prix":3.6,"min":2.5,"max":4.8,"obs":3.0},{"date":"2026-10-17","produit":"manioc","prix":3.0,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-10-17","produit":"maracudja","prix":4.8,"min":4.0,"max":7.0,"obs":4.0},{"date":"2026-10-17","produit":"melon","prix":4.4,"min":3.0,"max":6.5,"obs":4.0},{"date":"2026-10-17","produit":"navet","prix":2.5,"min":2.0,"max":3.0,"obs":2.5},{"date":"2026-10-17","produit":"orange","prix":3.5,"min":2.5,"max":4.5,"obs":3.5},{"date":"2026-10-17","produit":"oseille","prix":4.8,"min":3.5,"max":6.5,"obs":6.0},{"date":"2026-10-17","produit":"packchoi","prix":4.3,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-10-17","produit":"papaye","prix":3.7,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-10-17","produit":"pasteque","prix":2.1,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-10-17","produit":"patate","prix":3.9,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-10-17","produit":"persil","prix":22.6,"min":15.4,"max":28.0,"obs":25.0},{"date":"2026-10-17","produit":"piment","prix":13.9,"min":10.0,"max":18.0,"obs":18.0},{"date":"2026-10-17","produit":"piment_veg","prix":13.3,"min":10.0,"max":16.0,"obs":10.0},{"date":"2026-10-17","produit":"pitaya","prix":4.6,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-10-17","produit":"poivron","prix":8.8,"min":5.0,"max":12.0,"obs":8.0},{"date":"2026-10-17","produit":"prune_cythere","prix":3.3,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-10-17","produit":"sorossi","prix":4.6,"min":3.0,"max":6.5,"obs":4.0},{"date":"2026-10-17","produit":"tomate","prix":6.3,"min":4.0,"max":10.0,"obs":6.0},{"date":"2026-10-24","produit":"ananas","prix":5.0,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-10-24","produit":"aubergine","prix":2.9,"min":2.0,"max":5.0,"obs":3.0},{"date":"2026-10-24","produit":"avocat","prix":4.7,"min":4.0,"max":7.0,"obs":4.5},{"date":"2026-10-24","produit":"bacove_beurre","prix":2.9,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-10-24","produit":"bacove_pomme","prix":3.1,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-10-24","produit":"bacove_vert","prix":2.5,"min":2.0,"max":3.0,"obs":2.5},{"date":"2026-10-24","produit":"banane_cuire","prix":3.7,"min":3.0,"max":4.5,"obs":3.0},{"date":"2026-10-24","produit":"bredes","prix":6.3,"min":5.0,"max":8.0,"obs":7.0},{"date":"2026-10-24","produit":"chadeque","prix":2.9,"min":2.5,"max":3.5,"obs":2.8},{"date":"2026-10-24","produit":"chou","prix":4.8,"min":3.0,"max":6.5,"obs":4.5},{"date":"2026-10-24","produit":"chou_chinois","prix":4.4,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-10-24","produit":"christophine","prix":4.1,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-10-24","produit":"citron","prix":6.5,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-10-24","produit":"cive","prix":11.3,"min":8.0,"max":12.0,"obs":10.0},{"date":"2026-10-24","produit":"coco","prix":1.2,"min":0.5,"max":1.5,"obs":1.0},{"date":"2026-10-24","produit":"concombre","prix":2.1,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-10-24","produit":"concombre_long","prix":2.3,"min":2.0,"max":2.5,"obs":2.0},{"date":"2026-10-24","produit":"concombre_piquant","prix":4.0,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-10-24","produit":"concombre_torchon","prix":3.0},{"date":"2026-10-24","produit":"courgette","prix":4.2},{"date":"2026-10-24","produit":"dachine","prix":4.6,"min":3.5,"max":5.5,"obs":5.0},{"date":"2026-10-24","produit":"gingembre","prix":9.8,"min":5.0,"max":15.0,"obs":8.0},{"date":"2026-10-24","produit":"giraumon","prix":2.8,"min":2.0,"max":3.5,"obs":3.5},{"date":"2026-10-24","produit":"gombo","prix":5.7,"min":4.0,"max":7.0,"obs":6.0},{"date":"2026-10-24","produit":"haricot","prix":3.2,"min":3.0,"max":4.0,"obs":3.0},{"date":"2026-10-24","produit":"haricot_vert","prix":6.3},{"date":"2026-10-24","produit":"igname","prix":4.6,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-10-24","produit":"igname_jaune","prix":7.4,"min":6.5,"max":8.0,"obs":7.0},{"date":"2026-10-24","produit":"igname_violet","prix":5.0,"min":4.0,"max":5.5,"obs":5.0},{"date":"2026-10-24","produit":"laitue","prix":10.0,"min":7.0,"max":14.0,"obs":10.0},{"date":"2026-10-24","produit":"mais","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-10-24","produit":"mandarine","prix":4.3,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-10-24","produit":"mangue","prix":3.6,"min":2.5,"max":4.5,"obs":4.0},{"date":"2026-10-24","produit":"manioc","prix":3.0,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-10-24","produit":"maracudja","prix":4.6,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-10-24","produit":"melon","prix":4.5,"min":3.0,"max":6.5,"obs":4.0},{"date":"2026-10-24","produit":"navet","prix":2.4,"min":1.5,"max":3.0,"obs":2.5},{"date":"2026-10-24","produit":"orange","prix":3.4,"min":2.7,"max":3.5,"obs":3.0},{"date":"2026-10-24","produit":"oseille","prix":5.0,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-10-24","produit":"packchoi","prix":4.5,"min":3.0,"max":5.5,"obs":5.0},{"date":"2026-10-24","produit":"papaye","prix":3.5,"min":2.5,"max":4.5,"obs":3.5},{"date":"2026-10-24","produit":"pasteque","prix":2.0,"min":1.5,"max":2.5,"obs":2.0},{"date":"2026-10-24","produit":"patate","prix":4.0,"min":2.5,"max":5.5,"obs":4.0},{"date":"2026-10-24","produit":"persil","prix":21.2,"min":15.4,"max":25.0,"obs":20.0},{"date":"2026-10-24","produit":"piment","prix":11.5,"min":8.0,"max":18.0,"obs":10.0},{"date":"2026-10-24","produit":"piment_veg","prix":14.3,"min":10.0,"max":15.0,"obs":15.0},{"date":"2026-10-24","produit":"pitaya","prix":4.5},{"date":"2026-10-24","produit":"poivron","prix":8.7,"min":6.0,"max":13.0,"obs":8.0},{"date":"2026-10-24","produit":"prune_cythere","prix":3.4,"min":2.8,"max":3.5,"obs":3.0},{"date":"2026-10-24","produit":"sorossi","prix":4.7,"min":3.5,"max":6.5,"obs":4.0},{"date":"2026-10-24","produit":"tomate","prix":6.2,"min":4.0,"max":10.0,"obs":5.0},{"date":"2026-10-31","produit":"ananas","prix":4.8,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-10-31","produit":"aubergine","prix":3.1,"min":1.5,"max":8.0,"obs":3.5},{"date":"2026-10-31","produit":"avocat","prix":5.1,"min":3.9,"max":7.0,"obs":5.0},{"date":"2026-10-31","produit":"bacove_beurre","prix":3.2,"min":2.5,"max":4.5,"obs":2.5},{"date":"2026-10-31","produit":"bacove_pomme","prix":3.1,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-10-31","produit":"bacove_vert","prix":2.4,"min":2.0,"max":2.5,"obs":2.5},{"date":"2026-10-31","produit":"banane_cuire","prix":3.6,"min":2.5,"max":4.8,"obs":3.0},{"date":"2026-10-31","produit":"bredes","prix":6.1,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-10-31","produit":"chadeque","prix":2.9,"min":2.5,"max":3.8,"obs":2.5},{"date":"2026-10-31","produit":"chou","prix":5.1,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-10-31","produit":"chou_chinois","prix":4.5,"min":4.0,"max":5.5,"obs":4.0},{"date":"2026-10-31","produit":"christophine","prix":4.3,"min":3.5,"max":5.5,"obs":4.0},{"date":"2026-10-31","produit":"citron","prix":6.4,"min":5.0,"max":8.0,"obs":7.0},{"date":"2026-10-31","produit":"cive","prix":14.3,"min":13.0,"max":15.0,"obs":15.0},{"date":"2026-10-31","produit":"coco","prix":1.7,"min":1.2,"max":2.0,"obs":2.0},{"date":"2026-10-31","produit":"concombre","prix":2.0,"min":1.0,"max":3.0,"obs":2.0},{"date":"2026-10-31","produit":"concombre_long","prix":2.5,"min":2.0,"max":3.0,"obs":2.0},{"date":"2026-10-31","produit":"concombre_piquant","prix":3.5,"min":2.5,"max":5.0,"obs":2.5},{"date":"2026-10-31","produit":"concombre_torchon","prix":3.5,"min":3.0,"max":4.0,"obs":3.5},{"date":"2026-10-31","produit":"courgette","prix":4.6,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-10-31","produit":"dachine","prix":4.4,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-10-31","produit":"gingembre","prix":11.2,"min":7.0,"max":15.0,"obs":10.0},{"date":"2026-10-31","produit":"giraumon","prix":2.8,"min":2.0,"max":3.5,"obs":2.5},{"date":"2026-10-31","produit":"gombo","prix":5.8,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-10-31","produit":"haricot","prix":3.3,"min":3.0,"max":4.0,"obs":3.0},{"date":"2026-10-31","produit":"haricot_vert","prix":6.3,"min":6.0,"max":8.0,"obs":6.0},{"date":"2026-10-31","produit":"igname","prix":4.5,"min":3.5,"max":5.0,"obs":5.0},{"date":"2026-10-31","produit":"igname_jaune","prix":7.3,"min":6.0,"max":8.0,"obs":8.0},{"date":"2026-10-31","produit":"igname_violet","prix":4.9,"min":4.5,"max":5.0,"obs":5.0},{"date":"2026-10-31","produit":"laitue","prix":9.5,"min":7.0,"max":14.0,"obs":10.0},{"date":"2026-10-31","produit":"mais","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-10-31","produit":"mandarine","prix":4.4,"min":2.5,"max":6.0,"obs":4.0},{"date":"2026-10-31","produit":"mangue","prix":3.7,"min":2.8,"max":5.0,"obs":3.5},{"date":"2026-10-31","produit":"manioc","prix":3.0,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-10-31","produit":"maracudja","prix":5.1,"min":3.8,"max":7.0,"obs":5.0},{"date":"2026-10-31","produit":"melon","prix":5.2,"min":4.0,"max":6.5,"obs":5.0},{"date":"2026-10-31","produit":"navet","prix":2.9,"min":2.0,"max":4.0,"obs":3.0},{"date":"2026-10-31","produit":"orange","prix":3.6,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-10-31","produit":"oseille","prix":4.4,"min":3.5,"max":6.5,"obs":5.0},{"date":"2026-10-31","produit":"packchoi","prix":4.5,"min":4.0,"max":5.5,"obs":4.0},{"date":"2026-10-31","produit":"pamplemousse","prix":3.6},{"date":"2026-10-31","produit":"papaye","prix":3.8,"min":3.0,"max":4.0,"obs":4.0},{"date":"2026-10-31","produit":"parepou","prix":5.0},{"date":"2026-10-31","produit":"pasteque","prix":2.4,"min":1.5,"max":3.8,"obs":2.0},{"date":"2026-10-31","produit":"patate","prix":4.0,"min":3.0,"max":4.5,"obs":4.0},{"date":"2026-10-31","produit":"persil","prix":22.7,"min":18.8,"max":25.0,"obs":25.0},{"date":"2026-10-31","produit":"piment","prix":12.9,"min":8.0,"max":17.0,"obs":15.0},{"date":"2026-10-31","produit":"piment_veg","prix":13.8,"min":10.0,"max":18.0,"obs":15.0},{"date":"2026-10-31","produit":"pitaya","prix":5.9,"min":5.0,"max":8.0,"obs":5.0},{"date":"2026-10-31","produit":"poivron","prix":9.1,"min":7.0,"max":13.0,"obs":8.0},{"date":"2026-10-31","produit":"prune_cythere","prix":3.5,"min":2.5,"max":4.0,"obs":4.0},{"date":"2026-10-31","produit":"sorossi","prix":4.6,"min":3.5,"max":6.5,"obs":4.0},{"date":"2026-10-31","produit":"tomate","prix":6.5,"min":4.5,"max":9.0,"obs":6.0},{"date":"2026-11-07","produit":"ananas","prix":5.6,"min":4.0,"max":7.0,"obs":5.0},{"date":"2026-11-07","produit":"aubergine","prix":3.0,"min":1.5,"max":5.0,"obs":3.5},{"date":"2026-11-07","produit":"avocat","prix":4.8,"min":3.8,"max":7.0,"obs":4.5},{"date":"2026-11-07","produit":"bacove_beurre","prix":2.9,"min":2.0,"max":4.0,"obs":2.5},{"date":"2026-11-07","produit":"bacove_pomme","prix":3.2,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-11-07","produit":"bacove_vert","prix":2.4,"min":2.0,"max":2.8,"obs":2.5},{"date":"2026-11-07","produit":"banane_cuire","prix":3.9,"min":2.5,"max":5.5,"obs":3.5},{"date":"2026-11-07","produit":"bredes","prix":5.8,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-11-07","produit":"chadeque","prix":3.0,"min":2.5,"max":3.5,"obs":2.5},{"date":"2026-11-07","produit":"chou","prix":5.0,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-11-07","produit":"chou_chinois","prix":4.2,"min":3.5,"max":5.5,"obs":4.0},{"date":"2026-11-07","produit":"christophine","prix":3.9,"min":3.5,"max":5.0,"obs":3.5},{"date":"2026-11-07","produit":"citron","prix":6.0,"min":4.0,"max":8.0,"obs":5.0},{"date":"2026-11-07","produit":"cive","prix":12.5,"min":9.0,"max":15.0,"obs":15.0},{"date":"2026-11-07","produit":"coco","prix":1.3,"min":1.0,"max":1.5,"obs":1.5},{"date":"2026-11-07","produit":"concombre","prix":2.2,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-11-07","produit":"concombre_long","prix":2.6,"min":1.5,"max":3.5,"obs":2.5},{"date":"2026-11-07","produit":"concombre_piquant","prix":3.5,"min":2.2,"max":5.0,"obs":4.0},{"date":"2026-11-07","produit":"concombre_torchon","prix":2.9,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-11-07","produit":"courgette","prix":4.6,"min":3.5,"max":8.0,"obs":4.0},{"date":"2026-11-07","produit":"dachine","prix":4.5,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-11-07","produit":"gingembre","prix":10.0,"min":5.0,"max":15.0,"obs":10.0},{"date":"2026-11-07","produit":"giraumon","prix":2.9,"min":2.5,"max":4.0,"obs":2.5},{"date":"2026-11-07","produit":"gombo","prix":5.2,"min":4.0,"max":7.0,"obs":5.0},{"date":"2026-11-07","produit":"haricot","prix":3.0,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-11-07","produit":"haricot_vert","prix":6.0,"min":6.0,"max":6.0,"obs":6.0},{"date":"2026-11-07","produit":"igname","prix":5.0,"min":4.0,"max":6.0,"obs":4.5},{"date":"2026-11-07","produit":"igname_jaune","prix":7.2,"min":6.0,"max":8.0,"obs":7.0},{"date":"2026-11-07","produit":"igname_violet","prix":4.7,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-11-07","produit":"laitue","prix":9.6,"min":7.0,"max":14.0,"obs":10.0},{"date":"2026-11-07","produit":"mais","prix":5.0,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-07","produit":"mandarine","prix":4.9,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-07","produit":"mangue","prix":3.5,"min":2.0,"max":5.0,"obs":4.0},{"date":"2026-11-07","produit":"manioc","prix":2.9,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-11-07","produit":"maracudja","prix":4.6,"min":3.5,"max":7.0,"obs":4.0},{"date":"2026-11-07","produit":"melon","prix":4.5,"min":3.0,"max":5.0,"obs":5.0},{"date":"2026-11-07","produit":"navet","prix":2.2,"min":2.0,"max":2.5,"obs":2.0},{"date":"2026-11-07","produit":"orange","prix":3.3,"min":2.0,"max":4.0,"obs":3.5},{"date":"2026-11-07","produit":"oseille","prix":4.8,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-11-07","produit":"packchoi","prix":4.2,"min":3.5,"max":5.0,"obs":3.5},{"date":"2026-11-07","produit":"pamplemousse","prix":3.5},{"date":"2026-11-07","produit":"papaye","prix":3.6,"min":3.0,"max":4.8,"obs":3.5},{"date":"2026-11-07","produit":"parepou","prix":6.9},{"date":"2026-11-07","produit":"pasteque","prix":2.3,"min":2.0,"max":2.5,"obs":2.0},{"date":"2026-11-07","produit":"patate","prix":4.0,"min":3.0,"max":5.0,"obs":4.0},{"date":"2026-11-07","produit":"persil","prix":21.2,"min":15.4,"max":25.0,"obs":20.0},{"date":"2026-11-07","produit":"piment","prix":11.0,"min":7.0,"max":18.0,"obs":10.0},{"date":"2026-11-07","produit":"piment_veg","prix":13.4,"min":10.0,"max":18.0,"obs":15.0},{"date":"2026-11-07","produit":"pitaya","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-11-07","produit":"poivron","prix":8.9,"min":5.0,"max":15.0,"obs":10.0},{"date":"2026-11-07","produit":"prune_cythere","prix":3.0,"min":2.5,"max":3.5,"obs":3.0},{"date":"2026-11-07","produit":"sorossi","prix":4.4,"min":3.0,"max":5.0,"obs":5.0},{"date":"2026-11-07","produit":"tomate","prix":6.8,"min":5.0,"max":11.0,"obs":7.0},{"date":"2026-11-14","produit":"ananas","prix":5.6,"min":4.0,"max":7.0,"obs":5.0},{"date":"2026-11-14","produit":"aubergine","prix":3.0,"min":1.5,"max":5.0,"obs":3.5},{"date":"2026-11-14","produit":"avocat","prix":5.0,"min":3.8,"max":6.0,"obs":5.0},{"date":"2026-11-14","produit":"bacove_beurre","prix":3.0,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-11-14","produit":"bacove_pomme","prix":3.2,"min":2.5,"max":5.0,"obs":3.0},{"date":"2026-11-14","produit":"bacove_vert","prix":2.4,"min":2.0,"max":2.8,"obs":2.5},{"date":"2026-11-14","produit":"banane_cuire","prix":4.0,"min":2.5,"max":6.0,"obs":4.0},{"date":"2026-11-14","produit":"bredes","prix":6.0,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-11-14","produit":"chadeque","prix":3.0,"min":2.5,"max":3.8,"obs":2.5},{"date":"2026-11-14","produit":"chou","prix":5.1,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-11-14","produit":"chou_chinois","prix":4.3,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-11-14","produit":"christophine","prix":4.0,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-11-14","produit":"citron","prix":6.1,"min":5.0,"max":7.5,"obs":5.0},{"date":"2026-11-14","produit":"cive","prix":11.3,"min":8.0,"max":15.0,"obs":15.0},{"date":"2026-11-14","produit":"coco","prix":1.5,"min":1.0,"max":2.0,"obs":1.5},{"date":"2026-11-14","produit":"concombre","prix":2.3,"min":1.5,"max":3.8,"obs":2.5},{"date":"2026-11-14","produit":"concombre_long","prix":2.2,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-11-14","produit":"concombre_piquant","prix":3.0,"min":2.0,"max":4.5,"obs":4.0},{"date":"2026-11-14","produit":"concombre_torchon","prix":3.1,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-11-14","produit":"courgette","prix":4.7,"min":4.0,"max":7.0,"obs":4.0},{"date":"2026-11-14","produit":"dachine","prix":4.4,"min":3.5,"max":6.0,"obs":4.0},{"date":"2026-11-14","produit":"gingembre","prix":10.2,"min":8.0,"max":15.0,"obs":8.0},{"date":"2026-11-14","produit":"giraumon","prix":2.8,"min":2.0,"max":4.5,"obs":2.5},{"date":"2026-11-14","produit":"gombo","prix":5.3,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-11-14","produit":"haricot","prix":3.3,"min":2.3,"max":4.0,"obs":4.0},{"date":"2026-11-14","produit":"haricot_vert","prix":6.0,"min":6.0,"max":6.0,"obs":6.0},{"date":"2026-11-14","produit":"igname","prix":4.9,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-14","produit":"igname_jaune","prix":6.9,"min":5.0,"max":8.0,"obs":7.0},{"date":"2026-11-14","produit":"igname_violet","prix":5.1,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-14","produit":"laitue","prix":9.8,"min":6.0,"max":13.0,"obs":10.0},{"date":"2026-11-14","produit":"mais","prix":5.2,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-14","produit":"mandarine","prix":4.7,"min":4.0,"max":6.0,"obs":4.0},{"date":"2026-11-14","produit":"mangue","prix":3.3,"min":2.0,"max":5.0,"obs":3.5},{"date":"2026-11-14","produit":"manioc","prix":3.1,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-11-14","produit":"maracudja","prix":4.8,"min":3.5,"max":7.0,"obs":4.0},{"date":"2026-11-14","produit":"melon","prix":4.4,"min":3.0,"max":5.0,"obs":5.0},{"date":"2026-11-14","produit":"navet","prix":2.1,"min":2.0,"max":2.5,"obs":2.0},{"date":"2026-11-14","produit":"orange","prix":3.4,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-11-14","produit":"oseille","prix":4.6,"min":3.5,"max":6.0,"obs":5.0},{"date":"2026-11-14","produit":"packchoi","prix":4.1,"min":3.0,"max":5.5,"obs":4.0},{"date":"2026-11-14","produit":"pamplemousse","prix":3.5,"min":3.5,"max":3.5,"obs":3.5},{"date":"2026-11-14","produit":"papaye","prix":3.5,"min":3.0,"max":4.5,"obs":3.0},{"date":"2026-11-14","produit":"parepou","prix":8.0,"min":8.0,"max":8.0,"obs":8.0},{"date":"2026-11-14","produit":"pasteque","prix":2.2,"min":2.0,"max":2.5,"obs":2.0},{"date":"2026-11-14","produit":"patate","prix":3.9,"min":3.5,"max":4.8,"obs":3.5},{"date":"2026-11-14","produit":"persil","prix":20.3,"min":15.4,"max":25.0,"obs":20.0},{"date":"2026-11-14","produit":"piment","prix":11.4,"min":8.0,"max":18.0,"obs":10.0},{"date":"2026-11-14","produit":"piment_veg","prix":13.3,"min":8.0,"max":18.0,"obs":15.0},{"date":"2026-11-14","produit":"pitaya","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-11-14","produit":"poivron","prix":8.9,"min":6.0,"max":12.0,"obs":10.0},{"date":"2026-11-14","produit":"prune_cythere","prix":2.9,"min":2.5,"max":3.0,"obs":3.0},{"date":"2026-11-14","produit":"sorossi","prix":4.6,"min":3.0,"max":6.0,"obs":5.0},{"date":"2026-11-14","produit":"tomate","prix":6.8,"min":5.0,"max":11.0,"obs":6.0},{"date":"2026-11-21","produit":"ananas","prix":4.7,"min":3.5,"max":6.5,"obs":4.0},{"date":"2026-11-21","produit":"aubergine","prix":3.0,"min":1.3,"max":5.0,"obs":3.5},{"date":"2026-11-21","produit":"avocat","prix":4.4,"min":3.8,"max":6.0,"obs":4.0},{"date":"2026-11-21","produit":"bacove_beurre","prix":3.2,"min":2.5,"max":4.0,"obs":3.0},{"date":"2026-11-21","produit":"bacove_pomme","prix":3.0,"min":2.5,"max":4.5,"obs":3.0},{"date":"2026-11-21","produit":"bacove_vert","prix":2.2,"min":2.0,"max":3.0,"obs":2.0},{"date":"2026-11-21","produit":"banane_cuire","prix":4.2,"min":2.5,"max":5.0,"obs":4.0},{"date":"2026-11-21","produit":"bredes","prix":6.0,"min":5.0,"max":8.0,"obs":6.0},{"date":"2026-11-21","produit":"chadeque","prix":3.0,"min":2.5,"max":3.8,"obs":2.5},{"date":"2026-11-21","produit":"chou","prix":4.8,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-11-21","produit":"chou_chinois","prix":4.1,"min":3.5,"max":5.0,"obs":4.0},{"date":"2026-11-21","produit":"christophine","prix":4.5,"min":4.0,"max":5.0,"obs":4.0},{"date":"2026-11-21","produit":"citron","prix":5.2,"min":3.5,"max":7.0,"obs":5.0},{"date":"2026-11-21","produit":"cive","prix":10.8,"min":9.0,"max":15.0,"obs":10.0},{"date":"2026-11-21","produit":"coco","prix":1.3,"min":1.0,"max":1.5,"obs":1.0},{"date":"2026-11-21","produit":"concombre","prix":2.4,"min":1.3,"max":3.0,"obs":2.5},{"date":"2026-11-21","produit":"concombre_long","prix":2.3,"min":1.5,"max":3.0,"obs":2.5},{"date":"2026-11-21","produit":"concombre_piquant","prix":4.6,"min":4.0,"max":5.0,"obs":5.0},{"date":"2026-11-21","produit":"concombre_torchon","prix":2.9,"min":2.5,"max":4.0,"obs":3.5},{"date":"2026-11-21","produit":"courgette","prix":5.0,"min":3.0,"max":6.0,"obs":5.0},{"date":"2026-11-21","produit":"dachine","prix":4.5,"min":3.5,"max":5.5,"obs":5.0},{"date":"2026-11-21","produit":"gingembre","prix":9.1,"min":5.0,"max":15.0,"obs":10.0},{"date":"2026-11-21","produit":"giraumon","prix":2.9,"min":2.0,"max":4.0,"obs":4.0},{"date":"2026-11-21","produit":"gombo","prix":5.6,"min":4.0,"max":8.0,"obs":6.0},{"date":"2026-11-21","produit":"haricot","prix":2.9,"min":2.5,"max":4.0,"obs":2.5},{"date":"2026-11-21","produit":"haricot_vert","prix":6.0,"min":6.0,"max":6.0,"obs":6.0},{"date":"2026-11-21","produit":"igname","prix":5.0,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-21","produit":"igname_jaune","prix":7.8,"min":7.0,"max":8.5,"obs":8.0},{"date":"2026-11-21","produit":"igname_violet","prix":5.0,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-21","produit":"laitue","prix":9.4,"min":7.0,"max":15.0,"obs":8.0},{"date":"2026-11-21","produit":"mais","prix":5.8,"min":5.0,"max":6.5,"obs":6.0},{"date":"2026-11-21","produit":"mandarine","prix":4.8,"min":4.0,"max":6.0,"obs":5.0},{"date":"2026-11-21","produit":"mangue","prix":3.5,"min":2.0,"max":5.0,"obs":3.5},{"date":"2026-11-21","produit":"manioc","prix":2.9,"min":2.0,"max":3.5,"obs":3.0},{"date":"2026-11-21","produit":"maracudja","prix":4.4,"min":3.0,"max":7.0,"obs":5.0},{"date":"2026-11-21","produit":"melon","prix":3.7,"min":3.0,"max":5.0,"obs":3.0},{"date":"2026-11-21","produit":"navet","prix":2.4,"min":2.0,"max":3.5,"obs":2.0},{"date":"2026-11-21","produit":"orange","prix":3.2,"min":2.0,"max":4.5,"obs":3.0},{"date":"2026-11-21","produit":"oseille","prix":4.6,"min":3.5,"max":6.0,"obs":6.0},{"date":"2026-11-21","produit":"packchoi","prix":4.1,"min":3.5,"max":5.5,"obs":4.0},{"date":"2026-11-21","produit":"papaye","prix":3.6,"min":2.5,"max":5.0,"obs":3.5},{"date":"2026-11-21","produit":"pasteque","prix":2.3,"min":1.5,"max":3.0,"obs":2.0},{"date":"2026-11-21","produit":"patate","prix":3.9,"min":3.0,"max":5.0,"obs":3.5},{"date":"2026-11-21","produit":"persil","prix":21.1,"min":17.6,"max":25.0,"obs":20.0},{"date":"2026-11-21","produit":"piment","prix":10.7,"min":8.0,"max":17.0,"obs":8.0},{"date":"2026-11-21","produit":"piment_veg","prix":13.0,"min":8.0,"max":18.0,"obs":15.0},{"date":"2026-11-21","produit":"pitaya","prix":5.0,"min":5.0,"max":5.0,"obs":5.0},{"date":"2026-11-21","produit":"poivron","prix":9.1,"min":6.0,"max":12.0,"obs":8.0},{"date":"2026-11-21","produit":"prune_cythere","prix":3.0,"min":2.0,"max":3.5,"obs":3.0},{"date":"2026-11-21","produit":"sorossi","prix":4.7,"min":3.0,"max":6.5,"obs":5.0},{"date":"2026-11-21","produit":"tomate","prix":6.7,"min":5.0,"max":10.0,"obs":6.0}],"familles":[{"date":"2026-09-12","famille":"agrumes","guyane":4.44,"cayenne":4.03,"ile_cayenne":4.36,"kourou":4.52,"stlaurent":5.28},{"date":"2026-09-12","famille":"bananes","guyane":3.09,"cayenne":2.99,"ile_cayenne":3.47,"kourou":3.11,"stlaurent":2.5},{"date":"2026-09-12","famille":"condiments","guyane":15.5,"cayenne":14.23,"ile_cayenne":16.73,"kourou":17.33,"stlaurent":17.36},{"date":"2026-09-12","famille":"fruits","guyane":4.62,"cayenne":4.2,"ile_cayenne":4.74,"kourou":4.74,"stlaurent":5.75},{"date":"2026-09-12","famille":"fruits_tropicaux","guyane":4.93,"cayenne":4.44,"ile_cayenne":5.67,"kourou":5.04,"stlaurent":5.98},{"date":"2026-09-12","famille":"legumes","guyane":6.21,"cayenne":5.96,"ile_cayenne":6.2,"kourou":4.71,"stlaurent":7.63},{"date":"2026-09-12","famille":"legumes_tropicaux","guyane":4.86,"cayenne":4.58,"ile_cayenne":5.66,"kourou":4.33,"stlaurent":5.26},{"date":"2026-09-12","famille":"total","guyane":5.6,"cayenne":5.27,"ile_cayenne":5.66,"kourou":4.72,"stlaurent":7.01},{"date":"2026-09-12","famille":"tubercules","guyane":4.67,"cayenne":4.57,"ile_cayenne":4.11,"kourou":4.29,"stlaurent":6.3},{"date":"2026-09-19","famille":"agrumes","guyane":4.53,"cayenne":4.07,"ile_cayenne":4.83,"kourou":5.02,"stlaurent":5.25},{"date":"2026-09-19","famille":"bananes","guyane":2.99,"cayenne":2.92,"ile_cayenne":3.45,"kourou":2.98,"stlaurent":2.5},{"date":"2026-09-19","famille":"condiments","guyane":16.0,"cayenne":15.49,"ile_cayenne":17.85,"kourou":14.09,"stlaurent":16.91},{"date":"2026-09-19","famille":"fruits","guyane":4.45,"cayenne":4.11,"ile_cayenne":4.79,"kourou":4.41,"stlaurent":5.39},{"date":"2026-09-19","famille":"fruits_tropicaux","guyane":4.62,"cayenne":4.31,"ile_cayenne":5.38,"kourou":4.52,"stlaurent":5.37},{"date":"2026-09-19","famille":"legumes","guyane":6.48,"cayenne":6.2,"ile_cayenne":7.28,"kourou":5.54,"stlaurent":7.32},{"date":"2026-09-19","famille":"legumes_tropicaux","guyane":4.84,"cayenne":4.65,"ile_cayenne":5.84,"kourou":4.43,"stlaurent":4.95},{"date":"2026-09-19","famille":"total","guyane":5.67,"cayenne":5.37,"ile_cayenne":6.34,"kourou":4.99,"stlaurent":6.63},{"date":"2026-09-19","famille":"tubercules","guyane":4.67,"cayenne":4.48,"ile_cayenne":4.31,"kourou":4.68,"stlaurent":6.3},{"date":"2026-09-26","famille":"agrumes","guyane":4.15,"cayenne":3.83,"ile_cayenne":4.31,"kourou":3.83,"stlaurent":4.85},{"date":"2026-09-26","famille":"bananes","guyane":3.04,"cayenne":2.97,"ile_cayenne":3.4,"kourou":2.82,"stlaurent":2.5},{"date":"2026-09-26","famille":"condiments","guyane":16.04,"cayenne":15.14,"ile_cayenne":17.95,"kourou":14.0,"stlaurent":16.91},{"date":"2026-09-26","famille":"fruits","guyane":4.37,"cayenne":4.16,"ile_cayenne":4.62,"kourou":3.73,"stlaurent":5.02},{"date":"2026-09-26","famille":"fruits_tropicaux","guyane":4.55,"cayenne":4.33,"ile_cayenne":5.18,"kourou":3.83,"stlaurent":4.95},{"date":"2026-09-26","famille":"legumes","guyane":6.15,"cayenne":5.84,"ile_cayenne":6.41,"kourou":4.51,"stlaurent":7.23},{"date":"2026-09-26","famille":"legumes_tropicaux","guyane":4.81,"cayenne":4.72,"ile_cayenne":5.42,"kourou":3.84,"stlaurent":4.83},{"date":"2026-09-26","famille":"total","guyane":5.46,"cayenne":5.22,"ile_cayenne":5.7,"kourou":4.09,"stlaurent":6.38},{"date":"2026-09-26","famille":"tubercules","guyane":4.5,"cayenne":4.49,"ile_cayenne":4.04,"kourou":3.42,"stlaurent":5.8},{"date":"2026-10-03","famille":"agrumes","guyane":4.38,"cayenne":3.91,"ile_cayenne":4.88,"kourou":4.74,"stlaurent":4.85},{"date":"2026-10-03","famille":"bananes","guyane":2.88,"cayenne":2.81,"ile_cayenne":3.27,"kourou":2.85,"stlaurent":2.5},{"date":"2026-10-03","famille":"condiments","guyane":15.87,"cayenne":15.0,"ile_cayenne":18.16,"kourou":15.8,"stlaurent":16.5},{"date":"2026-10-03","famille":"fruits","guyane":4.4,"cayenne":3.98,"ile_cayenne":4.77,"kourou":4.65,"stlaurent":5.04},{"date":"2026-10-03","famille":"fruits_tropicaux","guyane":4.6,"cayenne":4.16,"ile_cayenne":5.32,"kourou":4.98,"stlaurent":4.99},{"date":"2026-10-03","famille":"legumes","guyane":6.04,"cayenne":5.77,"ile_cayenne":6.47,"kourou":4.73,"stlaurent":7.12},{"date":"2026-10-03","famille":"legumes_tropicaux","guyane":4.73,"cayenne":4.67,"ile_cayenne":5.61,"kourou":4.03,"stlaurent":4.73},{"date":"2026-10-03","famille":"total","guyane":5.39,"cayenne":5.07,"ile_cayenne":5.86,"kourou":4.69,"stlaurent":6.36},{"date":"2026-10-03","famille":"tubercules","guyane":4.53,"cayenne":4.25,"ile_cayenne":4.56,"kourou":4.9,"stlaurent":5.8},{"date":"2026-10-10","famille":"agrumes","guyane":4.41,"cayenne":4.18,"ile_cayenne":4.5,"kourou":4.28,"stlaurent":4.85},{"date":"2026-10-10","famille":"bananes","guyane":2.92,"cayenne":2.8,"ile_cayenne":3.44,"kourou":2.66,"stlaurent":2.5},{"date":"2026-10-10","famille":"fruits","guyane":4.31,"cayenne":4.02,"ile_cayenne":4.62,"kourou":3.67,"stlaurent":5.04},{"date":"2026-10-10","famille":"fruits_tropicaux","guyane":4.45,"cayenne":4.14,"ile_cayenne":5.11,"kourou":3.82,"stlaurent":4.99},{"date":"2026-10-10","famille":"legumes","guyane":6.22,"cayenne":6.1,"ile_cayenne":6.23,"kourou":4.34,"stlaurent":7.06},{"date":"2026-10-10","famille":"legumes_tropicaux","guyane":4.74,"cayenne":4.59,"ile_cayenne":5.43,"kourou":4.36,"stlaurent":4.69},{"date":"2026-10-10","famille":"total","guyane":5.51,"cayenne":5.33,"ile_cayenne":5.61,"kourou":4.09,"stlaurent":6.33},{"date":"2026-10-10","famille":"tubercules","guyane":4.55,"cayenne":4.41,"ile_cayenne":4.45,"kourou":4.25,"stlaurent":5.8},{"date":"2026-10-17","famille":"agrumes","guyane":4.67,"cayenne":4.78,"ile_cayenne":3.78,"kourou":3.96,"stlaurent":4.91},{"date":"2026-10-17","famille":"bananes","guyane":2.87,"cayenne":2.74,"ile_cayenne":3.42,"kourou":2.99,"stlaurent":2.5},{"date":"2026-10-17","famille":"condiments","guyane":15.57,"cayenne":14.85,"ile_cayenne":16.09,"kourou":14.33,"stlaurent":16.76},{"date":"2026-10-17","famille":"fruits","guyane":4.41,"cayenne":4.18,"ile_cayenne":4.51,"kourou":3.93,"stlaurent":5.12},{"date":"2026-10-17","famille":"fruits_tropicaux","guyane":4.56,"cayenne":4.27,"ile_cayenne":5.21,"kourou":4.22,"stlaurent":5.1},{"date":"2026-10-17","famille":"legumes","guyane":6.27,"cayenne":6.03,"ile_cayenne":6.39,"kourou":5.04,"stlaurent":7.1},{"date":"2026-10-17","famille":"legumes_tropicaux","guyane":4.76,"cayenne":4.71,"ile_cayenne":5.19,"kourou":4.4,"stlaurent":4.73},{"date":"2026-10-17","famille":"total","guyane":5.57,"cayenne":5.34,"ile_cayenne":5.69,"kourou":4.56,"stlaurent":6.4},{"date":"2026-10-17","famille":"tubercules","guyane":4.57,"cayenne":4.47,"ile_cayenne":4.07,"kourou":4.0,"stlaurent":5.8},{"date":"2026-10-24","famille":"agrumes","guyane":5.0,"cayenne":5.1,"ile_cayenne":4.97,"kourou":4.49,"stlaurent":null},{"date":"2026-10-24","famille":"bananes","guyane":2.95,"cayenne":2.91,"ile_cayenne":3.14,"kourou":2.86,"stlaurent":null},{"date":"2026-10-24","famille":"condiments","guyane":13.86,"cayenne":13.53,"ile_cayenne":16.48,"kourou":11.5,"stlaurent":null},{"date":"2026-10-24","famille":"fruits","guyane":4.3,"cayenne":4.23,"ile_cayenne":4.9,"kourou":3.92,"stlaurent":null},{"date":"2026-10-24","famille":"fruits_tropicaux","guyane":4.33,"cayenne":4.17,"ile_cayenne":5.64,"kourou":3.89,"stlaurent":null},{"date":"2026-10-24","famille":"legumes","guyane":5.96,"cayenne":6.03,"ile_cayenne":6.47,"kourou":4.54,"stlaurent":null},{"date":"2026-10-24","famille":"legumes_tropicaux","guyane":4.62,"cayenne":4.66,"ile_cayenne":4.95,"kourou":3.73,"stlaurent":null},{"date":"2026-10-24","famille":"total","guyane":5.34,"cayenne":5.35,"ile_cayenne":5.88,"kourou":4.31,"stlaurent":null},{"date":"2026-10-24","famille":"tubercules","guyane":4.6,"cayenne":4.65,"ile_cayenne":4.27,"kourou":4.6,"stlaurent":null},{"date":"2026-10-31","famille":"agrumes","guyane":4.74,"cayenne":5.17,"ile_cayenne":4.67,"kourou":4.84,"stlaurent":4.26},{"date":"2026-10-31","famille":"bananes","guyane":3.04,"cayenne":2.94,"ile_cayenne":3.5,"kourou":2.84,"stlaurent":2.75},{"date":"2026-10-31","famille":"condiments","guyane":15.75,"cayenne":15.36,"ile_cayenne":16.67,"kourou":15.4,"stlaurent":16.0},{"date":"2026-10-31","famille":"fruits","guyane":4.67,"cayenne":4.42,"ile_cayenne":4.62,"kourou":4.72,"stlaurent":4.91},{"date":"2026-10-31","famille":"fruits_tropicaux","guyane":4.72,"cayenne":4.08,"ile_cayenne":4.95,"kourou":4.94,"stlaurent":5.07},{"date":"2026-10-31","famille":"legumes","guyane":6.14,"cayenne":5.97,"ile_cayenne":6.43,"kourou":5.33,"stlaurent":6.7},{"date":"2026-10-31","famille":"legumes_tropicaux","guyane":4.62,"cayenne":4.53,"ile_cayenne":5.47,"kourou":4.27,"stlaurent":4.51},{"date":"2026-10-31","famille":"total","guyane":5.63,"cayenne":5.53,"ile_cayenne":5.74,"kourou":5.07,"stlaurent":6.07},{"date":"2026-10-31","famille":"tubercules","guyane":4.73,"cayenne":4.71,"ile_cayenne":4.46,"kourou":4.61,"stlaurent":5.04},{"date":"2026-11-07","famille":"agrumes","guyane":4.75,"cayenne":4.95,"ile_cayenne":4.94,"kourou":5.29,"stlaurent":3.94},{"date":"2026-11-07","famille":"bananes","guyane":2.97,"cayenne":2.89,"ile_cayenne":3.42,"kourou":2.77,"stlaurent":2.75},{"date":"2026-11-07","famille":"condiments","guyane":14.4,"cayenne":14.33,"ile_cayenne":18.62,"kourou":15.5,"stlaurent":13.17},{"date":"2026-11-07","famille":"fruits","guyane":4.48,"cayenne":4.26,"ile_cayenne":4.73,"kourou":4.72,"stlaurent":4.85},{"date":"2026-11-07","famille":"fruits_tropicaux","guyane":4.47,"cayenne":4.1,"ile_cayenne":5.3,"kourou":4.55,"stlaurent":5.24},{"date":"2026-11-07","famille":"legumes","guyane":6.16,"cayenne":6.23,"ile_cayenne":6.74,"kourou":5.5,"stlaurent":5.94},{"date":"2026-11-07","famille":"legumes_tropicaux","guyane":4.6,"cayenne":4.55,"ile_cayenne":5.39,"kourou":4.44,"stlaurent":4.32},{"date":"2026-11-07","famille":"total","guyane":5.52,"cayenne":5.46,"ile_cayenne":6.01,"kourou":5.12,"stlaurent":5.61},{"date":"2026-11-07","famille":"tubercules","guyane":4.86,"cayenne":4.9,"ile_cayenne":4.58,"kourou":4.66,"stlaurent":4.97},{"date":"2026-11-14","famille":"agrumes","guyane":4.61,"cayenne":4.73,"ile_cayenne":5.13,"kourou":4.8,"stlaurent":3.94},{"date":"2026-11-14","famille":"bananes","guyane":2.9,"cayenne":2.86,"ile_cayenne":3.25,"kourou":2.77,"stlaurent":2.75},{"date":"2026-11-14","famille":"condiments","guyane":14.06,"cayenne":14.93,"ile_cayenne":16.5,"kourou":15.7,"stlaurent":11.61},{"date":"2026-11-14","famille":"fruits","guyane":4.48,"cayenne":4.24,"ile_cayenne":4.7,"kourou":4.73,"stlaurent":4.85},{"date":"2026-11-14","famille":"fruits_tropicaux","guyane":4.47,"cayenne":4.11,"ile_cayenne":4.81,"kourou":4.75,"stlaurent":5.24},{"date":"2026-11-14","famille":"legumes","guyane":5.86,"cayenne":5.73,"ile_cayenne":6.92,"kourou":6.07,"stlaurent":5.45},{"date":"2026-11-14","famille":"legumes_tropicaux","guyane":4.57,"cayenne":4.37,"ile_cayenne":5.83,"kourou":4.81,"stlaurent":4.1},{"date":"2026-11-14","famille":"total","guyane":5.34,"cayenne":5.15,"ile_cayenne":6.12,"kourou":5.46,"stlaurent":5.27},{"date":"2026-11-14","famille":"tubercules","guyane":5.01,"cayenne":4.91,"ile_cayenne":4.98,"kourou":5.4,"stlaurent":4.97},{"date":"2026-11-21","famille":"agrumes","guyane":4.34,"cayenne":4.35,"ile_cayenne":4.85,"kourou":null,"stlaurent":3.94},{"date":"2026-11-21","famille":"bananes","guyane":2.95,"cayenne":2.89,"ile_cayenne":3.21,"kourou":null,"stlaurent":2.83},{"date":"2026-11-21","famille":"condiments","guyane":14.49,"cayenne":15.75,"ile_cayenne":16.62,"kourou":null,"stlaurent":11.83},{"date":"2026-11-21","famille":"fruits","guyane":4.35,"cayenne":4.22,"ile_cayenne":4.29,"kourou":null,"stlaurent":4.78},{"date":"2026-11-21","famille":"fruits_tropicaux","guyane":4.37,"cayenne":4.12,"ile_cayenne":4.3,"kourou":null,"stlaurent":5.24},{"date":"2026-11-21","famille":"legumes","guyane":6.11,"cayenne":5.98,"ile_cayenne":7.24,"kourou":null,"stlaurent":5.63},{"date":"2026-11-21","famille":"legumes_tropicaux","guyane":4.76,"cayenne":4.76,"ile_cayenne":5.6,"kourou":null,"stlaurent":4.15},{"date":"2026-11-21","famille":"total","guyane":5.45,"cayenne":5.28,"ile_cayenne":6.19,"kourou":null,"stlaurent":5.36},{"date":"2026-11-21","famille":"tubercules","guyane":4.93,"cayenne":5.03,"ile_cayenne":4.29,"kourou":null,"stlaurent":4.9}]};

/* ---------- Outils ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const nf0 = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
const nf1 = new Intl.NumberFormat('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1});
const nf2 = new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});
const eur = v => nf0.format(Math.round(v)) + ' €';
const pct = v => nf0.format(Math.round(v*100)) + ' %';
const sgn = v => (v>=0?'+':'−') + nf0.format(Math.abs(Math.round(v)));
const fd = d => d.getDate() + ' ' + MOIS[d.getMonth()];
const fdy = d => fd(d) + ' ' + d.getFullYear();
const JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];

const isoDay = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const uid = () => Math.random().toString(36).slice(2,10);
function mondayOf(d){ const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); x.setDate(x.getDate() - ((x.getDay()+6)%7)); return x; }
const START = mondayOf(new Date());
function weekDate(w){ const d = new Date(START); d.setDate(d.getDate()+7*w); return d; }
function midWeek(w){ const d = weekDate(w); d.setDate(d.getDate()+3); return d; }
function monthPos(d){ const y=d.getFullYear(); const a=new Date(y,0,1), b=new Date(y+1,0,1); return 12*(d-a)/(b-a); }
function interp12(arr, d){ const x = monthPos(d) - 0.5; const i = Math.floor(x); const f = x - i; const a = arr[(i%12+12)%12], b = arr[((i+1)%12+12)%12]; return a*(1-f) + b*f; }
function outside(v, lo, hi){ return v < lo ? lo - v : (v > hi ? v - hi : 0); }
const joursPluie = p => 27*(1 - Math.exp(-p/170));
const zone = () => ZONE[state.zone];
function eff(c, k){ const o = state.overrides[c.id]; return (o && o[k] != null && isFinite(o[k])) ? o[k] : c[k]; }

/* ---------- Emplacement de l'exploitation ---------- */
const nf3 = new Intl.NumberFormat('fr-FR',{minimumFractionDigits:3,maximumFractionDigits:3});
function hav(a1,o1,a2,o2){ const r = Math.PI/180, da = (a2-a1)*r, dO = (o2-o1)*r; const x = Math.sin(da/2)**2 + Math.cos(a1*r)*Math.cos(a2*r)*Math.sin(dO/2)**2; return 2*6371*Math.asin(Math.sqrt(x)); }
const inGuyane = (lat, lon) => lat>2 && lat<6.2 && lon>-55 && lon<-51.2;
function locate(lat, lon){
  const c0 = Math.cos(lat*Math.PI/180), X = (o)=>o*c0*111.32, Y = (a)=>a*110.57;
  let best = null;
  for (const [a,b,km] of EDGES){ const A = NODE[a], B = NODE[b];
    const ax = X(A.lon), ay = Y(A.lat), vx = X(B.lon)-ax, vy = Y(B.lat)-ay, px = X(lon), py = Y(lat), L2 = vx*vx+vy*vy;
    const t = clamp(L2 ? ((px-ax)*vx+(py-ay)*vy)/L2 : 0, 0, 1), dd = Math.hypot(ax+t*vx-px, ay+t*vy-py);
    if (!best || dd < best.dd) best = {a,b,km,t,dd}; }
  let fl = null; for (const n of NODES) if (n.fret){ const d = hav(lat,lon,n.lat,n.lon); if (!fl || d < fl.d) fl = {n,d}; }
  if (fl && best.dd > 35 && fl.d < best.dd) return {mode:'fret', zone:'fleuve', near:fl.n, access:fl.d};
  const acc = best.dd*1.3, near = best.t < .5 ? NODE[best.a] : NODE[best.b];
  return {mode:'road', zone:near.zone, near, access:acc, distTo: id => acc + Math.min(best.t*best.km + DIST[best.a][id], (1-best.t)*best.km + DIST[best.b][id])};
}
let LOC = null;
function resolveLoc(){
  const l = state.lieu; let r;
  if (l.mode==='node' && NODE[l.id]){ const n = NODE[l.id];
    r = n.fret ? {mode:'fret', zone:n.zone, near:n, access:0} : {mode:'road', zone:n.zone, near:n, access:0, distTo: id => DIST[n.id][id]};
    r.label = n.nom; }
  else if ((l.mode==='gps' || l.mode==='coords') && isFinite(l.lat) && isFinite(l.lon) && inGuyane(l.lat, l.lon)){
    r = locate(l.lat, l.lon); r.label = `${l.mode==='gps'?'Votre position':'Vos coordonnées'}, près de ${r.near.nom}`; }
  else { state.lieu = {mode:'node', id:'cayenne'}; return resolveLoc(); }
  r.dist = {}; for (const m of MARCHES) r.dist[m.id] = m.local ? 0 : (r.mode==='road' ? r.distTo(MARKET_NODE[m.id]) : null);
  LOC = r; state.zone = r.zone;
  const [sh, sb] = NODE_SOL[r.near.id] || ['ferral','argile'], b = state.basse/100, mix = k => (1-b)*SOLS[sh][k] + b*SOLS[sb][k];
  SOILFX = {haut:sh, bas:sb, pluie:mix('pluie'), sec:mix('sec'), besoin:mix('besoin'), rdt:mix('rdt')};
}

/* ---------- Carburant : prix préfectoral + tendance des 5 dernières années ---------- */
const FUEL = {};
function computeFuel(){
  for (const type of ['essence','gazole']){
    const s = Object.entries(CARBU.mois).map(([k,v])=>({k, t:+k.slice(0,4) + (+k.slice(5,7)-1)/12, v:+v[type]})).filter(x=>x.v>0).sort((a,b)=>a.t-b.t);
    const last = s[s.length-1], win = s.filter(x=>x.t > last.t - 5.75), first = win[0];
    const years = {}; win.forEach(x=>{ const y = Math.floor(x.t+1e-9); (years[y] = years[y] || []).push(x.v); });
    const pts = Object.entries(years).map(([y,a])=>[+y, a.reduce((p,q)=>p+q,0)/a.length]);
    const n = pts.length, mx = pts.reduce((q,p)=>q+p[0],0)/n, my = pts.reduce((q,p)=>q+p[1],0)/n;
    let num = 0, den = 0; pts.forEach(([x,y])=>{ num += (x-mx)*(y-my); den += (x-mx)**2; });
    FUEL[type] = {last, first, pts, slope: den ? num/den : 0, n:s.length};
  }
}
function fuelAt(type, d){ const m = FUEL[type]; const t = d.getFullYear() + (d.getMonth() + d.getDate()/31)/12; return Math.max(.8*m.last.v, m.last.v + m.slope*Math.max(0, t - m.last.t)); }
const moisCle = k => MOIS[+k.slice(5,7)-1] + ' ' + k.slice(0,4);

/* ---------- Séries climatiques par zone ---------- */
const SER = {};
function stationMonths(id){
  const ann = CLIMAT.stations[id].annees, out = {};
  for (const y of Object.keys(ann).map(Number)) for (let m=0;m<12;m++){ const v = ann[y]; if (v.p[m]!=null && v.t[m]!=null && v.x[m]!=null) out[y*12+m] = {p:v.p[m], t:v.t[m], x:v.x[m]}; }
  return out;
}
const moisAbs = A => MOIS[((A%12)+12)%12] + ' ' + Math.floor(A/12);
function series(zid){
  if (SER[zid]) return SER[zid];
  const st = ZONE[zid].st, sm = st.map(stationMonths);
  let E = Math.min(...sm.map(o=>Math.max(...Object.keys(o).map(Number))));
  while (E > 0 && sm.some(o=>!o[E])) E--;
  const S = E - NM + 1, r = {p:[],t:[],x:[],S,E,s0:((S%12)+12)%12};
  for (let i=0;i<NM;i++){ const A = S+i; for (const k of ['p','t','x']){ let v=0,n=0; for (const o of sm){ const q = o[A] || o[A-12] || o[A+12]; if (q){ v+=q[k]; n++; } } r[k][i] = n ? v/n : 0; } }
  const byM = k => Array.from({length:12},(_,m)=>{ const a=[]; for (let i=0;i<NM;i++) if ((S+i)%12===m) a.push(r[k][i]); return a; });
  const P = byM('p'), T = byM('t'), X = byM('x'), mean = a => a.reduce((x,y)=>x+y,0)/a.length;
  r.mp = P.map(mean); r.mt = T.map(mean); r.mx = X.map(mean); r.minp = P.map(a=>Math.min(...a)); r.maxp = P.map(a=>Math.max(...a));
  r.ann = Array.from({length:NY},(_,j)=>r.p.slice(j*12,j*12+12).reduce((a,b)=>a+b,0));
  const n = st.map(id=>NORM[id]);
  r.np = Array.from({length:12},(_,m)=> n.reduce((q,v)=>q+v.p[m],0)/n.length);
  r.nt = n.every(v=>v.t) ? Array.from({length:12},(_,m)=> n.reduce((q,v)=>q+v.t[m],0)/n.length) : null;
  let hot = null; const y0 = Math.floor(S/12), y1 = Math.floor(E/12);
  for (let y=y0; y<=y1; y++){ const ts = []; for (let m=0;m<12;m++){ const A=y*12+m; const qs = sm.map(o=>o[A]).filter(Boolean); if (qs.length===sm.length) ts.push(qs.reduce((q,v)=>q+v.t,0)/qs.length); } if (ts.length===12){ const t = mean(ts); if (!hot || t>hot.t) hot = {y,t}; } }
  r.hot = hot; r.label = moisAbs(S) + ' à ' + moisAbs(E);
  // Ensoleillement : relevés de Cayenne-Rochambeau (heures par mois) ; mois manquant = même mois d'une année voisine, sinon normale
  const sa = CLIMAT.stations.cay.annees, sunAt = A => { const v = sa[Math.floor(A/12)]; const x = v && v.s ? v.s[((A%12)+12)%12] : null; return x!=null ? x : null; };
  r.s = Array.from({length:NM},(_,i)=>{ const A = S+i; return sunAt(A) ?? sunAt(A-12) ?? sunAt(A+12) ?? NORM.cay.s[((A%12)+12)%12]; });
  r.ms = byM('s').map(mean); r.ns = NORM.cay.s.slice();
  return SER[zid] = r;
}
/* Climat de la semaine w dans le scénario k : k-ième des 10 années de la fenêtre glissante */
const climCache = new Map();
function clim(w, k){
  const key = state.zone+':'+k+':'+w; let r = climCache.get(key); if (r) return r;
  const s = series(state.zone), d = midWeek(w);
  const base = ((START.getMonth() - s.s0) % 12 + 12) % 12;
  const x = base + (d.getFullYear()*12 + monthPos(d)) - (START.getFullYear()*12 + START.getMonth()) + k*12 - 0.5;
  const i = Math.floor(x), f = x - i, N = NM;
  const g = (a, j) => a[((j%N)+N)%N];
  const lin = a => g(a,i)*(1-f) + g(a,i+1)*f;
  const p = lin(s.p), jours = joursPluie(p);
  r = {pluie:p, jours, tmoy:lin(s.t), tmax:lin(s.x), hr:72+.6*jours, pluieSem:p*7/30.44, soleil:lin(s.s)};
  climCache.set(key, r); return r;
}

/* ---------- Pâques / Pentecôte ---------- */
function paques(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da,12); }
const PQ = {}, paquesDe = y => PQ[y] || (PQ[y] = paques(y));
/* Bouillon d'awara : les légumes qui entrent dans la recette (c.paques) se vendent plus cher les deux semaines avant Pâques et avant la Pentecôte.
   La hausse est mesurée produit par produit sur les relevés DAAF : prix des deux samedis avant la fête comparé aux semaines d'avant et d'après
   (on garde le plus haut des deux pour ne pas confondre avec une hausse de saison). Sans relevé : +25 % à Pâques, et 40 % de la hausse de Pâques à la Pentecôte. */
let FETE = {};
function feteDe(d){ const x = Math.round((d - paquesDe(d.getFullYear()))/864e5); return x>=-10 && x<=1 ? 'pq' : (x>=39 && x<=50 ? 'pt' : null); }
function hausseFete(c, k){ if (!c || !c.paques) return 1; const m = FETE[c.id] || {}, pq = m.pq != null ? m.pq : 1.25; return k==='pq' ? pq : (m.pt != null ? m.pt : 1 + (pq - 1)*.4); }
function fete(d, c){ const k = feteDe(d); return k ? hausseFete(c, k) : 1; }
function estimFetes(){
  FETE = {}; const by = {}, moy = a => a.reduce((q,v)=>q+v,0)/a.length;
  for (const r of OFFICIEL.releves||[]){
    if (r.marche && r.marche!=='guyane') continue;
    const c = CROP[r.produit], p = +r.prix, d = new Date(r.date+'T12:00:00'); if (!c || !c.paques || !(p>0) || isNaN(d)) continue;
    const y = d.getFullYear(), x0 = Math.round((d - paquesDe(y))/864e5);
    for (const [k, off] of [['pq',0],['pt',49]]){ const x = x0 - off, g = x>=-10 && x<=1 ? 'w' : x>=-38 && x<=-11 ? 'b' : x>=2 && x<=23 ? 'a' : null; if (!g) continue;
      const A = (by[c.id] = by[c.id] || {}), K = (A[k] = A[k] || {}), o = (K[y] = K[y] || {w:[], b:[], a:[]}); o[g].push(p); }
  }
  for (const id in by) for (const k in by[id]){
    const rs = Object.entries(by[id][k]).filter(([,o])=>o.w.length && o.b.length>=2 && o.a.length>=2).map(([y,o])=>({y:+y, r:moy(o.w)/Math.max(moy(o.b), moy(o.a))}));
    if (!rs.length) continue;
    const r = rs.reduce((q,x)=>q+x.r,0)/rs.length, F = (FETE[id] = FETE[id] || {});
    F[k] = r >= 1.05 ? Math.min(3, r) : 1; F[k+'Ans'] = rs.map(x=>x.y);
  }
}

/* ---------- Prix ---------- */
function saison(c, m, d){ return (1 + c.amp*m.amp*(interp12(IDX,d)/IDXM - 1)) * fete(d, c); }
let CAL = {};
/* Mercuriales DAAF : prix moyen Guyane par produit + prix moyen par famille dans chaque marché.
   Marché de l'appli -> colonne DAAF ; culture -> famille DAAF utilisée pour l'écart entre marchés. */
const MKT_DAAF = {cayenne:'cayenne', remire:'ile_cayenne', matoury:'ile_cayenne', kourou:'kourou', stlaurent:'stlaurent'};
const FAM_DAAF = {cive:'condiments', persil:'condiments', piment:'condiments', piment_veg:'condiments', patate:'tubercules', dachine:'tubercules', igname:'tubercules', igname_jaune:'tubercules', igname_violet:'tubercules',
  tayove:'tubercules', manioc:'tubercules', melon:'fruits', pasteque:'fruits', gingembre:'fruits'};
VERGER.forEach(c=>{ FAM_DAAF[c.id] = c.fam==='rutacees' ? 'agrumes' : c.fam==='musacees' ? 'bananes' : 'fruits_tropicaux'; });
let RATIO = {}, DERNIER = {};
MARCHES.forEach(m=>{ m.mult0 = m.mult; });
function buildRatios(){
  RATIO = {}; const now = Date.now(), acc = {};
  for (const f of OFFICIEL.familles||[]){ const d = new Date(f.date+'T12:00:00'); if (isNaN(d) || !(+f.guyane>0)) continue;
    const w = Math.pow(.5, Math.max(0, now-d)/DEMI_VIE);
    for (const mid in MKT_DAAF){ const v = +f[MKT_DAAF[mid]]; if (!(v>0)) continue;
      const a = (acc[f.famille] = acc[f.famille] || {}); const o = (a[mid] = a[mid] || {s:0,w:0}); o.s += w*v/f.guyane; o.w += w; } }
  for (const fam in acc){ RATIO[fam] = {}; for (const mid in acc[fam]) RATIO[fam][mid] = acc[fam][mid].s/acc[fam][mid].w; }
  const L = RATIO.legumes; MARCHES.forEach(m=>{ m.mult = (L && L.cayenne && L[m.id]) ? L[m.id]/L.cayenne : m.mult0; });
}
function ratioMarche(c, mid){ const r = RATIO[FAM_DAAF[c.id] || 'legumes'] || RATIO.legumes; return r && r[mid] ? r[mid] : null; }
const DEMI_VIE = 2*365.25*86400000; // un relevé vieux de deux ans compte moitié moins qu'un relevé récent
function buildCal(){
  estimFetes(); buildRatios(); CAL = {}; DERNIER = {}; const groups = {}, now = Date.now(), res = [];
  const add = (c, m, p, d) => (groups[c.id+'|'+m.id] = groups[c.id+'|'+m.id] || []).push({d,p,c,m,w:Math.pow(.5, Math.max(0, now-d)/DEMI_VIE)});
  const ventes = (state.plantations||[]).flatMap(x=>(x.ventes||[]).map(v=>({date:v.date, marche:v.marche, produit:x.culture, prix:v.prix})));
  for (const r of [].concat(OFFICIEL.releves||[], ventes)){
    const c = CROP[r.produit], p = +r.prix, d = new Date(r.date+'T12:00:00');
    if (!c || !(p>0) || isNaN(d)) continue;
    if (r.marche && r.marche !== 'guyane'){ const m = MKT[r.marche]; if (m) add(c, m, p, d); continue; }
    // Prix moyen Guyane -> prix de chaque marché selon l'écart relevé par la DAAF pour la famille du produit
    if (!DERNIER[c.id] || d > DERNIER[c.id].d) DERNIER[c.id] = {d, prix:p, min:+r.min||null, max:+r.max||null, obs:+r.obs||null};
    for (const mid in MKT_DAAF){ const q = ratioMarche(c, mid); add(c, MKT[mid], p*(q != null ? q : MKT[mid].mult0), d); }
  }
  for (const k in groups){
    const g = groups[k], c = g[0].c, m = g[0].m, W = g.reduce((s,x)=>s+x.w,0);
    const level = g.reduce((s,x)=>s + x.w*x.p/saison(c,m,x.d),0)/W;
    const months = Array.from({length:12},()=>({s:0,w:0})); g.forEach(x=>{ const o = months[x.d.getMonth()]; o.s += x.w*x.p/fete(x.d, c); o.w += x.w; }); // la hausse de Pâques est remise à sa vraie date chaque année
    const covered = months.filter(o=>o.w>0).length;
    const monthly = covered>=9 ? months.map((o,i)=> o.w ? o.s/o.w : level*saison(c,m,new Date(2026,i,15,12))) : null;
    const last = g.reduce((a,b)=> b.d>a.d ? b : a);
    (CAL[c.id] = CAL[c.id] || {})[m.id] = {n:g.length, level, monthly, last:{date:last.d, prix:last.p}};
    if (g.length >= 8) g.forEach(x=>res.push(x.p/(level*saison(c,m,x.d)) - 1));
  }
  if (res.length >= 40){ const mu = res.reduce((a,b)=>a+b,0)/res.length; ALEA = clamp(Math.sqrt(res.reduce((a,b)=>a+(b-mu)**2,0)/res.length), .05, .4); } else ALEA = .15;
}
function baseEstim(c){
  const o = state.overrides[c.id]; if (o && o.prix != null) return o.prix;
  return baseReel(c);
}
function baseReel(c){ // prix moyen annuel à Cayenne : mercuriales si disponibles, sinon estimation de départ
  const cal = CAL[c.id]; if (cal && cal.cayenne && cal.cayenne.n >= 3) return cal.cayenne.level;
  if (cal){ let s=0,n=0; for (const mid in cal){ if (mid==='local') continue; s += cal[mid].level/MKT[mid].mult*cal[mid].n; n += cal[mid].n; } if (n>=3) return s/n; }
  return c.prix;
}
const priceCache = new Map();
function priceW(c, m, w){
  const key = c.id+'|'+m.id+'|'+w; let v = priceCache.get(key); if (v != null) return v;
  const d = midWeek(w), base = baseEstim(c), cal = CAL[c.id] && CAL[c.id][m.id];
  if (m.local){ const ref = CAL[c.id] && CAL[c.id].local; v = (ref && ref.n>=3 ? ref.level : base*zone().local)*saison(c,m,d); }
  else if (cal && cal.monthly) v = interp12(cal.monthly, d)*fete(d, c);
  else v = ((cal && cal.n>=3) ? cal.level : base*m.mult)*saison(c,m,d);
  priceCache.set(key, v); return v;
}
function source(c, m){ const cal = CAL[c.id] && CAL[c.id][m.id]; return cal && cal.n>=3 ? 'reel' : 'estim'; }
function marketPrices(c, h0, h1){
  return MARCHES.map(m=>{ let s=0; for (let k=h0;k<=h1;k++) s += priceW(c,m,k); return {m, prix:s/(h1-h0+1), src:source(c,m)}; });
}

/* ---------- Lune (calculée pour les dates réelles) ---------- */
const SYN = 29.530588853, REFNM = Date.UTC(2000,0,6,18,14);
function moonAge(d){ const x = (d.getTime()-REFNM)/86400000; return ((x%SYN)+SYN)%SYN; }
function moonFav(c, d){ const a = moonAge(d); return c.lune==='bas' ? (a>=16.3 && a<=28.0) : (a>=1.5 && a<=13.3); }
function phaseNom(a){ const n=['Nouvelle lune','Premier croissant','Premier quartier','Gibbeuse croissante','Pleine lune','Gibbeuse décroissante','Dernier quartier','Dernier croissant']; return n[Math.floor((a/SYN)*8+0.5)%8]; }
function favFrac(c, w){ let n=0; for (let i=0;i<7;i++){ const d = weekDate(w); d.setDate(d.getDate()+i); if (moonFav(c,d)) n++; } return n/7; }
function sowDay(c, w){ // jour de plantation conseillé : 1er jour favorable de la semaine, sinon le plus proche (±4 j)
  for (let i=0;i<7;i++){ const d = weekDate(w); d.setDate(d.getDate()+i); if (moonFav(c,d)) return {d, fav:true}; }
  for (let off=1; off<=4; off++) for (const sg of [-1,1]){ const d = weekDate(w); d.setDate(d.getDate() + (sg<0 ? -off : 6+off)); if (d >= weekDate(0) && moonFav(c,d)) return {d, fav:true, hors:true}; }
  return {d: weekDate(w), fav:false};
}
function moonSVG(a, size){
  const r = size/2 - 1, cx = size/2, cy = size/2, ph = a/SYN, k = Math.cos(2*Math.PI*ph), wax = ph < .5, rx = Math.abs(k)*r;
  const inner = wax ? (k>0?0:1) : (k>0?1:0);
  const lit = `M${cx} ${cy-r} A${r} ${r} 0 0 ${wax?1:0} ${cx} ${cy+r} A${rx.toFixed(2)} ${r} 0 0 ${inner} ${cx} ${cy-r}Z`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="${r}" style="fill:var(--moon-dark)"/><path d="${lit}" style="fill:var(--moon-lit)"/></svg>`;
}

/* ---------- Simulation d'une plantation pour une année climatique ---------- */
function simulate(c, p, k){
  const abri = state.conduite==='abri' && c.abri, irrig = state.conduite!=='sec';
  const cycle = eff(c,'cycle'); let prog = 0, w = p;
  while (prog < 1 && w < p+90){ const cl = clim(w,k); const low = clamp((cl.jours-8)/18,0,1); const tf = 1 + .04*outside(cl.tmoy+(abri?1.5:0), c.tmin, c.tmax); prog += 7/(cycle*(1+(abri?.06:.12)*low)*tf); w++; }
  const g = w - p, h0 = w, h1 = h0 + c.recS - 1;
  let sp=0, sh=0, ss=0, st=0, so=0, ws=0, irrMm=0;
  for (let q=p; q<=h1; q++){
    const cl = clim(q,k), harv = q>=h0, late = !harv && (q-p) >= .6*g, wt = (harv||late) ? 1.5 : 1;
    let lp = Math.min(.9, c.sP*SOILFX.pluie*Math.min(.85, .7*Math.max(0, cl.pluie - c.pluieMax)/c.pluieMax)); if (abri) lp *= .25;
    let lh = c.sH*Math.max(0, cl.hr-80)/10*.35; if (abri) lh *= .6;
    const bes = c.besoin*SOILFX.besoin, def = Math.max(0, bes - .8*cl.pluie);
    let ls = 0; if (irrig) irrMm += def*7/30.44; else ls = Math.min(.9, c.sS*SOILFX.sec*Math.min(.9, def/bes)*.9);
    const lt = Math.min(.6, .06*Math.max(0, cl.tmax+(abri?2:0)-c.tcrit) + .04*outside(cl.tmoy+(abri?1.5:0), c.tmin, c.tmax));
    const lo = Math.min(.5, c.sL*Math.max(0, 1 - cl.soleil*(abri?.85:1)/c.sol));
    sp += wt*lp; sh += wt*lh; ss += wt*ls; st += wt*lt; so += wt*lo; ws += wt;
  }
  const L = {pluie:sp/ws, hum:sh/ws, sec:ss/ws, chaleur:st/ws, soleil:so/ws, anim:Math.min(.6, eff(c,'anim')*PRESSION[state.pression])};
  const rdtPot = eff(c,'rdt')*(abri?ABRI_RDT:1)*SOILFX.rdt*(PERSO_F[c.id] ? PERSO_F[c.id].f : 1);
  const rdt = Math.max(.03*rdtPot, rdtPot*(1-L.pluie)*(1-L.hum)*(1-L.sec)*(1-L.chaleur)*(1-L.soleil)*(1-L.anim)*rotation(c,p).f);
  return {g,h0,h1,occ:h1-p+1,L,rdt,rdtPot,irrMm,abri,irrig};
}
/* Saisons analogues pondérées selon El Niño / La Niña annoncé */
const rotCache = new Map(), PERSO_F = {};
function seasonKey(A){ const y = Math.floor(A/12), m = ((A%12)+12)%12, y0 = m >= 6 ? y : y-1; return y0 + '-' + String(y0+1).slice(2); }
function ensoW(d){
  const s = series(state.zone), pv = ENSO && ENSO.prevision, base = ((START.getMonth() - s.s0) % 12 + 12) % 12;
  const keys = Array.from({length:NY},(_,k)=>seasonKey(s.S + base + 12*k)), uni = Array(NY).fill(1/NY);
  if (!pv) return {w:uni, alpha:0, keys};
  const [ey, em] = pv.emission.split('-').map(Number), [hy, hm] = pv.horizon.split('-').map(Number);
  const mH = (d.getFullYear()-ey)*12 + (d.getMonth()+1) - em, H = (hy-ey)*12 + hm - em;
  const alpha = clamp(pv.confiance||0, 0, 1) * clamp(1 - (mH - H)/4, 0, 1);
  const raw = keys.map(k=> ENSO.saisons[k]==null ? 0 : Math.exp(-((ENSO.saisons[k]-pv.oni)**2)/(2*.8*.8)));
  const S = raw.reduce((a,b)=>a+b,0);
  if (!S || alpha <= 0) return {w:uni, alpha:0, keys};
  return {w: raw.map(r=> alpha*r/S + (1-alpha)/NY), alpha, keys};
}
const topSaisons = (w, keys) => keys.map((k,i)=>({k, w:w[i]})).sort((a,b)=>b.w-a.w).filter(x=>x.w>.12).slice(0,3).map(x=>x.k).join(', ');
/* Rotation : ce qui a déjà poussé sur la parcelle choisie */
function rotation(c, p){ // ce qui a poussé ou pousse encore sur la parcelle choisie : famille, ennemis communs, azote, racines profondes
  const key = c.id+'|'+p; let r = rotCache.get(key); if (r) return r;
  r = {f:1, note:''};
  if (state.parcelle && !c.perenne){ const d = weekDate(p); let worst = null, bon = null;
    for (const x of state.plantations){ if (x.parcelle !== state.parcelle) continue;
      const pc = CROP[x.culture], dx = new Date(x.date+'T12:00:00'); if (!pc || !(dx < d)) continue;
      const fin = x.recolteDate ? new Date(x.recolteDate+'T12:00:00') : new Date(dx.getTime() + eff(pc,'cycle')*864e5); if (!pc.perenne) fin.setDate(fin.getDate() + 7*pc.recS);
      const mo = (d - dx)/(30.44*86400000), q = suite(pc, c, mo, !x.recolteKg && fin > d); if (!q.why.length) continue;
      const it = {pen:q.pen, note:`${pc.nom} sur cette parcelle depuis le ${fd(dx)} : ${q.why.join(', ')}`};
      if (q.pen > 0 && (!worst || q.pen > worst.pen)) worst = it; if (q.pen < 0 && (!bon || q.pen < bon.pen)) bon = it; }
    if (worst || bon) r = {f: 1 - (worst ? worst.pen : 0) - (bon ? bon.pen : 0), note: [worst, bon].filter(Boolean).map(i=>i.note).join('. ')}; }
  rotCache.set(key, r); return r;
}
/* Vos récoltes notées recalent le rendement du modèle pour votre ferme */
function persoFactor(c){
  const xs = (state.plantations||[]).filter(x=>x.culture===c.id && x.recolteKg>0 && x.predRdt>0 && x.surface>0).map(x=>(x.recolteKg/x.surface)/x.predRdt);
  if (!xs.length) return {f:1, n:0};
  const m = xs.reduce((a,b)=>a+b,0)/xs.length, n = xs.length;
  return {f: clamp(1 + (m-1)*n/(n+2), .3, 2), n, brut:m};
}
/* Hausse du prix des semences et plants (hors engrais) */
function plantsIdx(d){
  const pts = Object.entries(PLANTS_IDX).map(([y,v])=>[+y+.5, v]), n = pts.length, mx = pts.reduce((q,p)=>q+p[0],0)/n, my = pts.reduce((q,p)=>q+p[1],0)/n;
  let num = 0, den = 0; pts.forEach(([x,y])=>{ num += (x-mx)*(y-my); den += (x-mx)**2; });
  const sl = den ? num/den : 0, last = pts[n-1];
  return {v: last[1] + sl*(d.getFullYear() + d.getMonth()/12 - last[0]), sl, pct: sl/last[1]};
}
const PLANTS_REF = plantsIdx(new Date(2026,5,15)).v;

/* Agrégation : saisons pondérées × 3 situations de marché */
function aggregate(c, p){
  const sims = []; for (let k=0;k<NY;k++) sims.push(simulate(c,p,k));
  const EW = ensoW(midWeek(Math.round(sims.reduce((q,x)=>q+x.h0,0)/NY))), W = EW.w;
  const meanS = f => sims.reduce((q,x,i)=>q+W[i]*f(x),0);
  const L = {pluie:meanS(x=>x.L.pluie), hum:meanS(x=>x.L.hum), sec:meanS(x=>x.L.sec), chaleur:meanS(x=>x.L.chaleur), soleil:meanS(x=>x.L.soleil), anim:sims[0].L.anim};
  const h0 = Math.round(meanS(x=>x.h0)), h1 = h0 + c.recS - 1, rdtM = meanS(x=>x.rdt), vendu = state.vendu/100;
  const dH = midWeek(Math.round((h0+h1)/2)), fuelP = fuelAt(state.fuel, dH), gazP = fuelAt('gazole', dH);
  const soldKg = Math.max(1, rdtM*vendu*state.surface), trips = c.recS*state.trips, taux = state.mo==='smic' ? state.taux : 0;
  const mk = marketPrices(c, h0, h1).map(x=>{
    const km = LOC.dist[x.m.id]; let trTot = 0, hV = 0;
    if (x.m.local) hV = 2*c.recS;
    else if (LOC.mode==='fret'){ trTot = FRET_KG*soldKg + trips*state.place; hV = trips*6; }
    else { trTot = trips*(2*km*(state.conso/100*fuelP + state.usure) + state.place); hV = trips*(2*km/50 + 4); }
    return Object.assign(x, {km, trips: x.m.local ? 0 : trips, trTot, hV, tr: trTot/soldKg, net: x.prix - (trTot + hV*taux)/soldKg}); });
  const best = mk.reduce((a,b)=> b.net>a.net ? b : a);
  const prixEau = .25*gazP + .20; // €/m³ pompé au gazole
  const plF = plantsIdx(weekDate(p)).v/PLANTS_REF, intr = eff(c,'cout') - eff(c,'pl') + eff(c,'pl')*plF;
  const heures = eff(c,'h')*state.surface/100 + best.hV, mo = heures*taux/state.surface;
  const chocs = [-ALEA, 0, ALEA], scen = [];
  sims.forEach((x,i)=>{
    const pf = clamp(Math.pow(rdtM/x.rdt, ELAST), .75, 1.5);
    const eau = x.irrMm/1000*prixEau, abriC = x.abri ? ABRI_AN*x.occ/52 : 0, cout = intr + eau + abriC;
    const tr = best.m.local ? 0 : (LOC.mode==='fret' ? FRET_KG*x.rdt*vendu + trips*state.place/state.surface : best.trTot/state.surface);
    for (const ch of chocs){ const recette = x.rdt*vendu*best.prix*pf*(1+ch), marge = recette - tr - cout - mo;
      scen.push({x, w:W[i]/3, ch, recette, cout, eau, abriC, tr, marge, parMois: marge/(x.occ/4.345)}); }
  });
  const mean = f => scen.reduce((q,y)=>q+y.w*f(y),0);
  const quant = (f, q) => { const a = scen.map(y=>({v:f(y), w:y.w, y})).sort((u,v)=>u.v-v.v); let cum = 0; for (const it of a){ cum += it.w; if (cum >= q - 1e-9) return it; } return a[a.length-1]; };
  const mv = state.metric==='mois' ? (y=>y.parMois) : (y=>y.marge);
  const val = state.scenario==='prudent' ? quant(mv,.2).v : mean(mv);
  const badIt = quant(y=>y.marge,.2), bad = badIt.y;
  const cause = bad.x.rdt < .85*rdtM && bad.ch >= 0 ? 'mauvaise récolte (météo)' : (bad.ch < 0 && bad.x.rdt >= .85*rdtM ? 'prix bas (marché saturé ou importations)' : 'météo et prix défavorables');
  const lf = favFrac(c, p), perte = scen.reduce((q,y)=>q+(y.marge<0?y.w:0),0);
  let si = 0; for (let q=h0;q<=h1;q++) si += saison(c, MKT.cayenne, midWeek(q)); si /= c.recS;
  const cout = mean(y=>y.cout), tr = mean(y=>y.tr), marge = mean(y=>y.marge);
  return {c, p, h0, h1, occ:h1-p+1, g:h0-p, L, sims, scen, W, ensoA:EW.alpha, ensoTop:topSaisons(W, EW.keys),
    rdt:rdtM, rdtPot:sims[0].rdtPot, cout, plF, coutEau:mean(y=>y.eau), coutAbri:mean(y=>y.abriC), tr, mo, heures, taux, recette:mean(y=>y.recette),
    marge, parMois:mean(y=>y.parMois), margeP20:badIt.v, parMoisP20:quant(y=>y.parMois,.2).v,
    minMarge:Math.min(...scen.map(y=>y.marge)), maxMarge:Math.max(...scen.map(y=>y.marge)),
    nPerte:Math.round(perte*10), rentables:Math.round((1-perte)*10), cause,
    remH: heures > 0 ? (marge + mo)*state.surface/heures : 0,
    prixRevient:(cout + tr + mo)/Math.max(.01, rdtM*vendu), mk, best, si, lf, val, fuelP, trips, rot:rotation(c,p), perso:PERSO_F[c.id],
    score: val + Math.abs(val)*LUNE_BONUS*(2*lf-1),
    abri:sims[0].abri, noAbri:state.conduite==='abri' && !c.abri, dureeJ:Math.round(meanS(x=>x.g)*7)};
}
/* Pluie attendue pour le mois i après le mois courant, pondérée par la saison annoncée */
function expectedMonth(i){
  const s = series(state.zone), base = ((START.getMonth() - s.s0) % 12 + 12) % 12, d = new Date(START.getFullYear(), START.getMonth()+i, 15, 12), EW = ensoW(d);
  let v = 0; for (let k=0;k<NY;k++) v += EW.w[k]*s.p[((base + i + 12*k) % NM + NM) % NM];
  return {d, v, alpha:EW.alpha};
}
let GRID = {};
function computeAll(){
  climCache.clear(); priceCache.clear(); rotCache.clear(); satCache.clear(); yrCache.clear(); vergerCache.clear(); GRID = {};
  for (const c of CULTURES) PERSO_F[c.id] = persoFactor(c);
  for (const c of CULTURES){ const arr = []; for (let p=0;p<52;p++) arr.push(aggregate(c,p)); GRID[c.id] = arr; }
}
/* ---------- Fruits et cultures pérennes : calcul sur plusieurs années ---------- */
const MOISL = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const vergerCache = new Map(), VENTE_JOUR = 150; // kg (ou pièces) de fruits vendus par jour de marché
const Uq = c => U(c)==='kg' ? 'kg' : 'pièces', Up = c => U(c)==='kg' ? '€/kg' : '€ pièce', Upar = c => U(c)==='kg' ? 'par kg' : 'par pièce';
function moisPlantation(){ // début des pluies : 1er mois à 150 mm ou plus après le mois le plus sec (11 dernières saisons de la zone)
  const mp = series(state.zone).mp; let dry = 0; for (let i=1;i<12;i++) if (mp[i] < mp[dry]) dry = i;
  for (let k=1;k<12;k++){ const m = (dry+k)%12; if (mp[m] >= 150) return {m, dry, mm:mp[m]}; }
  return {m:(dry+2)%12, dry, mm:mp[(dry+2)%12]};
}
function pertesV(c, zid, irrig, animF, sfx){ // pertes d'une année moyenne : saison sèche sans arrosage, mois trop pluvieux, animaux et insectes
  const s = series(zid), bes = c.besoin*sfx.besoin; let sec = 0, mouil = 0, def = 0;
  s.mp.forEach(p=>{ const d = Math.max(0, bes - .8*p); def += d; sec += Math.min(1, d/bes); mouil += Math.min(1, Math.max(0, p - c.pluieMax)/c.pluieMax); });
  return {sec: irrig ? 0 : Math.min(.6, c.sS*sfx.sec*sec/12), pluie: Math.min(.6, c.sP*sfx.pluie*.6*mouil/12), anim: Math.min(.6, animF), def};
}
function vergerCalc(c){
  let V = vergerCache.get(c.id); if (V) return V;
  const irrig = state.conduite!=='sec', L = pertesV(c, state.zone, irrig, eff(c,'anim')*PRESSION[state.pression], SOILFX), def = L.def;
  const R = REF[c.id], guy = enGuyane(c), keep = x => (1-x.sec)*(1-x.pluie)*(1-x.anim), irrP = !!(guy && irrig && R.irr), PR = irrP ? R.irr : R;
  const effI = k => (irrP && R.irr[k] != null && !(state.overrides[c.id] && state.overrides[c.id][k] != null)) ? R.irr[k] : eff(c,k);
  let rdtPot, rdt, base = null, L0 = null, ratio = null, cap = null, capped = false;
  if (guy){ // moyenne des agriculteurs de Guyane, corrigée de l'écart entre vos conditions et les conditions moyennes de Guyane
    const irrRef = irrP, N = {pluie:1, sec:1, besoin:1, rdt:1}, Z = ZONES.map(z=>pertesV(c, z.id, irrRef, c.anim, N));
    L0 = {sec: moyV(Z.map(x=>x.sec)), pluie: moyV(Z.map(x=>x.pluie)), anim: c.anim};
    ratio = {sec:(1-L.sec)/(1-L0.sec), pluie:(1-L.pluie)/(1-L0.pluie), anim:(1-L.anim)/(1-L0.anim), sol:SOILFX.rdt};
    base = eff(c,'rdtAn')*(irrRef ? R.irr.moy/R.moy : 1); cap = irrRef ? R.irr.max : R.max;
    rdt = base*ratio.sec*ratio.pluie*ratio.anim*ratio.sol; if (cap && rdt > cap){ rdt = cap; capped = true; }
    rdtPot = cap || base;
  } else { rdtPot = eff(c,'rdtAn')*SOILFX.rdt; rdt = rdtPot*keep(L); }
  const d6 = new Date(START); d6.setMonth(d6.getMonth()+6);
  const fuelP = fuelAt(state.fuel, d6), gazP = fuelAt('gazole', d6), vendu = state.vendu/100;
  const soldKg = Math.max(1, rdt*vendu*state.surface), taux = state.mo==='smic' ? state.taux : 0;
  const trips = Math.max(1, Math.min(c.recS*state.trips, Math.ceil(soldKg/VENTE_JOUR))); // fruits récoltés toute l'année : on ne va au marché que pour des charges utiles
  const route = x => { const km = LOC.dist[x.m.id]; let trTot = 0, hV = 0;
    if (x.m.local) hV = 2*c.recS;
    else if (LOC.mode==='fret'){ trTot = FRET_KG*soldKg + trips*state.place; hV = trips*6; }
    else { trTot = trips*(2*km*(state.conso/100*fuelP + state.usure) + state.place); hV = trips*(2*km/50 + 4); }
    return Object.assign(x, {km, trips: x.m.local ? 0 : trips, trTot, hV, tr: trTot/soldKg, net: x.prix - (trTot + hV*taux)/soldKg}); };
  const mkNow = marketPrices(c, 0, 3).map(route), mkAn = marketPrices(c, 0, 51).map(route);
  const best = mkAn.reduce((a,b)=> b.net>a.net ? b : a);
  const eau = irrig ? .5*def/1000*(.25*gazP + .20) : 0; // arrosage d'appoint en saison sèche, pompé au gazole
  const recette = rdt*vendu*best.prix, tr = best.trTot/state.surface, moC = effI('h')*taux/100, moV = best.hV*taux/state.surface;
  const coutAn = effI('coutAn'), margeAn = recette - tr - coutAn - eau - moC - moV;
  const Y = Math.min(25, Math.ceil(c.ans + c.vie)), flux = []; let cum = 0, retour = null;
  for (let y=1; y<=Y; y++){ // 1re année de récolte à moitié, puis pleine production jusqu'à la fin de vie
    const pf = R && PR.prod ? (y <= PR.prod.length ? PR.prod[y-1] : PR.moy)/PR.moy : clamp(y - c.ans, 0, 1)*(y - c.ans <= 1 ? .5 : 1); // premières années : récolte relevée en Guyane
    const f = pf*clamp(c.ans + c.vie - (y-1), 0, 1);
    const v = (f > 0 ? f*(recette - tr - moV) - coutAn - eau - moC : -.6*coutAn - .5*moC) - (y===1 ? eff(c,'coutPl') : 0);
    cum += v; flux.push({y, f, v, cum}); if (retour == null && cum >= 0 && f > 0) retour = y;
  }
  V = {c, L, L0, R, PR, irrP, guy, base, ratio, cap, capped, rdtPot, rdt, mkNow, mkAn, best, recette, tr, eau, coutAn, moC, moV, margeAn, flux, retour, moyAn: cum/Y, Y, trips, fuelP, soldKg,
    prixRevient: (coutAn + eau + moC + moV + tr)/Math.max(.01, rdt*vendu), plant: moisPlantation(), irrig};
  vergerCache.set(c.id, V); return V;
}
function prochainMois(m){ const d = new Date(START.getFullYear(), m, 1); if (d < new Date(START.getFullYear(), START.getMonth(), 1)) d.setFullYear(d.getFullYear()+1); return d; }

/* ---------- Voisins et rotation ---------- */
function plantesEnPlace(){ // cultures notées dans le carnet qui sont encore au champ aujourd'hui
  const today = new Date();
  return (state.plantations||[]).filter(x=>{ const pc = CROP[x.culture], d0 = new Date(x.date+'T12:00:00'); if (!pc || d0 > today) return false;
    if (pc.perenne) return true; if (x.recolteKg) return false;
    const fin = x.recolteDate ? new Date(x.recolteDate+'T12:00:00') : new Date(d0.getTime() + eff(pc,'cycle')*864e5); fin.setDate(fin.getDate() + 7*pc.recS); return fin >= today; });
}
function risqueVoisins(c){ // cultures en place qui ont les mêmes ennemis
  if (c.perenne) return [];
  return plantesEnPlace().map(x=>({x, pc:CROP[x.culture], g:ravCommuns(c, CROP[x.culture], true)})).filter(y=>!y.pc.perenne && y.g.length)
    .map(y=>Object.assign(y, {parc:(state.parcelles.find(q=>q.id===y.x.parcelle)||{}).nom || 'une parcelle'}));
}
const nomL = c => nomCourt(c).toLowerCase();
function pestChip(c){
  const r = risqueVoisins(c); if (!r.length) return '';
  const y = r[0], g = y.g.map(k=>RAV[k].nom).join(', ');
  return `<span class="sat pest"><span class="sat-ic" aria-hidden="true"></span><span><b>Mêmes insectes</b> que ${esc(nomL(y.pc))} en place sur « ${esc(y.parc)} » (${esc(g)}) : plantez loin de cette culture.</span></span>`;
}
function suiteTxt(prev, c){
  const r = suite(prev, c, 0);
  if (!r.why.length) return `Après ${nomL(prev)} : pas de famille ni d’ennemis en commun.`;
  return `Après ${nomL(prev)} : ${r.why.join(', ')}${r.pen < -.005 ? ` (+${pct(-r.pen)} de récolte)` : r.pen > .005 ? ` (−${pct(r.pen)} de récolte)` : ''}.`;
}
function voisinsHTML(c){
  const autres = CULTURES.filter(o=>o.id!==c.id), li = (o, t) => `<li><b>${esc(nomCourt(o))}</b>${t ? ' : '+esc(t) : ''}</li>`;
  const bons = bonsVoisins(c);
  let h = `<div class="vois">`;
  h += `<div class="vcol good"><h4>Bons voisins</h4><ul>${bons.length ? bons.slice(0,5).map(v=>li(v.o, v.x)).join('') : '<li class="muted">Pas d’association particulière connue : séparez-le simplement des cultures qui ont les mêmes ennemis.</li>'}</ul></div>`;
  if (!c.perenne){
    const loin = autres.map(o=>{ const g = ravCommuns(c, o, true); return {o, g, sc:(o.fam===c.fam ? 1 : 0) + g.length}; }).filter(x=>x.g.length).sort((a,b)=>b.sc-a.sc);
    const gN = [...new Set(loin.flatMap(x=>x.g))].map(k=>RAV[k].nom), sol = (RAV_DE[c.id]||[]).filter(k=>!RAV[k].vole);
    h += `<div class="vcol warn"><h4>À éloigner</h4>${loin.length ? `<p>${esc(loin.slice(0,8).map(x=>nomCourt(x.o)).join(', '))}${loin.length>8?' et d’autres':''}</p><p class="small muted">Mêmes insectes : ${esc(gN.join(', '))}. Une culture déjà en place leur sert de réservoir : plantez à distance ou sur une autre parcelle.</p>` : '<p>Aucune culture de l’appli n’attire les mêmes insectes.</p>'}
      ${sol.length ? `<p class="small muted">Dans le sol : ${esc(sol.map(k=>`${RAV[k].nom} (${RAV[k].mois} mois sans ${RAV[k].c.length > 1 ? 'culture du groupe' : 'cette culture'} au même endroit)`).join(', '))}.</p>` : ''}</div>`;
    const tri = arr => arr.sort((a,b)=>a.r.pen-b.r.pen);
    let avant = tri(autres.map(o=>({o, r:suite(o, c, 0)})).filter(x=>x.r.pen < -.005)), apres = tri(autres.map(o=>({o, r:suite(c, o, 0)})).filter(x=>x.r.pen < -.005));
    const neutre = (f) => autres.filter(o=>o.fam!==c.fam && Math.abs(f(o).pen) < .005 && !f(o).why.length).slice(0,4).map(o=>({o, r:{why:['ni même famille ni mêmes ennemis'], pen:0}}));
    if (!avant.length) avant = neutre(o=>suite(o, c, 0));
    if (!apres.length) apres = neutre(o=>suite(c, o, 0));
    const lr = x => li(x.o, x.r.why.join(', ') + (x.r.pen < -.005 ? ` (+${pct(-x.r.pen)})` : ''));
    h += `<div class="vcol"><h4>À planter avant</h4><ul>${avant.slice(0,4).map(lr).join('')}</ul></div>`;
    h += `<div class="vcol"><h4>À planter après</h4><ul>${apres.slice(0,4).map(lr).join('')}</ul></div>`;
  }
  h += '</div>';
  const r = risqueVoisins(c);
  if (r.length) h += `<p class="sat pest big"><span class="sat-ic" aria-hidden="true"></span><span><b>Dans votre carnet :</b> ${esc(r.slice(0,3).map(y=>`${nomL(y.pc)} en place sur « ${y.parc} » (${y.g.length ? y.g.map(k=>RAV[k].nom).join(', ') : 'même famille'})`).join(', '))}. Plantez ce légume loin de ${r.length>1?'ces cultures':'cette culture'}, ou attendez la fin de ${r.length>1?'leur':'sa'} récolte.</span></p>`;
  return h;
}

/* ---------- Un fruit en détail ---------- */
function renderVergerDetail(c){
  const V = vergerCalc(c), pm = V.plant, d0 = prochainMois(pm.m), d1 = new Date(d0); d1.setMonth(d1.getMonth() + Math.round(c.ans*12));
  const nb = Math.max(1, Math.round(c.d.n*state.surface)), parAn = total(V.rdt), mk = V.mkAn.slice().sort((a,b)=>b.net-a.net), maxNet = Math.max(...mk.map(m=>m.net), .01);
  const ansTxt = a => a < 1 ? `${Math.round(a*12)} mois` : `${nfD(a)} an${a>=2?'s':''}`;
  const plantTxt = V.irrig ? `Avec arrosage, vous pouvez planter toute l’année. Au début des pluies (${MOISL[pm.m]}, ${nf0.format(pm.mm)} mm en moyenne), l’arrosage coûte moins.`
    : `Plantez au début des pluies, quand la terre reste humide plusieurs mois : ${MOISL[pm.m]} dans votre zone (${nf0.format(pm.mm)} mm en moyenne, après ${MOISL[pm.dry]}, le mois le plus sec).`;
  const maint = d0.getFullYear()===START.getFullYear() && d0.getMonth()===START.getMonth();
  let h = `<div class="plan">
    <div class="pcard best"><div class="k">Quand planter</div><div class="big">${maint ? `Maintenant (${MOISL[pm.m]})` : esc(MOISL[pm.m].charAt(0).toUpperCase()+MOISL[pm.m].slice(1)) + ' ' + d0.getFullYear()}</div><div class="t">${esc(plantTxt)}</div>
      <div class="s">${esc(nf0.format(nb))} ${esc(c.d.u)} pour ${nf0.format(state.surface)} m² : ${nfD(c.d.r/100)} m entre les rangs et ${nfD(c.d.p/100)} m entre deux pieds sur le rang.</div></div>
    <div class="pcard kg"><div class="k">Première récolte</div><div class="big">Après ${ansTxt(c.ans)}</div><div class="t">Vers ${MOISL[d1.getMonth()]} ${d1.getFullYear()} si vous plantez en ${MOISL[pm.m]}, puis environ ${nfD(c.vie)} ans de production. Récolte ${esc(c.saison)}.</div></div>
    <div class="pcard ${V.margeAn > 0 ? 'best' : 'evit'}"><div class="k">En pleine production</div><div class="big ${V.margeAn<0?'perte':'gain'}">${eur(total(V.margeAn))} par an</div>
      <div class="t">Environ ${nf0.format(parAn)} ${Uq(c)} par an sur ${nf0.format(state.surface)} m², vendus à ${esc(V.best.m.nom)} (${nf2.format(V.best.prix)} ${Up(c)}).</div></div>
  </div>
  <div class="kpis">
    <div><span class="k">Mise en place</span><span class="v perte">${eur(total(eff(c,'coutPl')))}</span><span class="s">plants et plantation, puis ${eur(total(V.coutAn))} d’entretien par an</span></div>
    <div><span class="k">Rentabilisé</span><span class="v">${V.retour ? (V.retour===1 ? 'dès la 1re année' : 'la '+V.retour+'e année') : 'jamais'}</span><span class="s">${V.retour ? 'l’argent gagné couvre la mise en place et l’attente' : 'les ventes ne couvrent pas les frais dans vos conditions'}</span></div>
    <div><span class="k">Gain moyen par an</span><span class="v ${V.moyAn<0?'perte':'gain'}">${eur(total(V.moyAn))}</span><span class="s">sur ${V.Y} ans, années d’attente comprises</span></div>
    <div><span class="k">Prix de revient</span><span class="v">${nf2.format(V.prixRevient)} ${Up(c)}</span><span class="s">prix minimum pour couvrir entretien, travail et transport en pleine production</span></div>
  </div>
  <div class="choice-btns"><button type="button" class="btn" id="vgPlante">Je plante ce fruit</button></div>
  <div class="two">
    <div>
      <div class="chart-title">Où vendre <span>sur l’année, une fois en production</span></div>
      <div class="scroll-x"><table class="vg-mkt"><thead><tr><th>Marché</th><th class="r">Distance</th><th class="r">Prix attendu</th><th class="r">Transport</th><th class="r">Net ${Upar(c)}</th><th style="width:20%"></th></tr></thead><tbody>${mk.map(m=>`<tr class="${m===V.best?'best':''}"><td>${esc(m.m.nom)}${m===V.best?'<span class="badge">meilleur</span>':''}</td>
        <td class="r num">${m.m.local ? 'sur place' : (m.km==null ? 'fret' : nf0.format(m.km)+' km')}</td><td class="r num">${nf2.format(m.prix)}</td><td class="r num${m.tr>0?' perte':''}">${m.tr>0?'−'+nf2.format(m.tr):'0'}</td>
        <td class="r num ${m.net<0?'perte':'gain'}">${nf2.format(m.net)}</td><td><div class="netbar" style="width:${Math.max(0,m.net)/maxNet*100}%"></div></td></tr>`).join('')}</tbody></table></div>
      <p class="small muted" style="margin:8px 0 0">${DERNIER[c.id] ? `Mercuriale DAAF du ${fd(DERNIER[c.id].d)} : ${nf2.format(DERNIER[c.id].prix)} ${Up(c)} en moyenne en Guyane${DERNIER[c.id].min && DERNIER[c.id].max ? ` (de ${nf2.format(DERNIER[c.id].min)} à ${nf2.format(DERNIER[c.id].max)} €)` : ''}.` : 'Pas encore de relevé DAAF pour ce fruit : prix estimé.'} ${V.trips} jours de marché par an, environ ${nf0.format(VENTE_JOUR)} ${Uq(c)} vendus par jour.</p>
    </div>
    <div>
      <div class="chart-title">Pourquoi ce chiffre <span>par an, en pleine production</span></div>
      <ul class="factors">${pourquoiRdt(c, V)}
        <li><span>Recette (${nf0.format(state.vendu)} % vendus à ${nf2.format(V.best.prix)} ${Up(c)})</span><span class="pos">${eur(total(V.recette))}</span></li>
        ${V.tr > 0 ? `<li><span>Transport vers ${esc(V.best.m.nom)}</span><span class="neg">−${eur(total(V.tr))}</span></li>` : ''}
        <li><span>Entretien (engrais, taille, traitements)${V.eau > .005 ? ', arrosage '+nf2.format(V.eau)+' €/m²' : ''}</span><span class="neg">−${eur(total(V.coutAn + V.eau))}</span></li>
        <li><span>Main-d’œuvre${state.mo==='smic' ? '' : ', non comptée'} : entretien, récolte et vente</span><span class="neg">${V.moC + V.moV > 0 ? '−'+eur(total(V.moC + V.moV)) : '0 €'}</span></li>
        <li><span><b>Gain par an en pleine production</b></span><span class="${V.margeAn>=0?'pos':'neg'}"><b>${eur(total(V.margeAn))}</b></span></li>
      </ul>
    </div>
  </div>
  <div>
    <div class="chart-title">Soleil, eau et sol <span>ce qu’il faut pour viser le haut de la fourchette</span></div>
    ${besoinsHTML(c, V)}
  </div>
  <div>
    <div class="chart-title">Voisins et associations <span>ce qui pousse bien avec ce fruit</span></div>
    ${voisinsHTML(c)}
  </div>`;
  $('#dVerger').innerHTML = h;
}

function pourquoiRdt(c, V){ // d'où vient la récolte par an
  const R = V.R, li = (a, b, k='mono') => `<li><span>${a}</span><span class="${k}">${b}</span></li>`, sg = r => (r >= 1 ? '+' : '−') + pct(Math.abs(r - 1));
  if (!V.guy){
    const t = R && R.src==='reunion' ? 'Moyenne relevée à La Réunion (pas de fiche en Guyane)' : 'Repère en bonnes conditions (pas de chiffre mesuré en Guyane pour ce fruit)';
    return li(t, parHa(c, eff(c,'rdtAn'))) + (R && R.note ? `<li class="small muted"><span>${esc(R.note)}</span><span></span></li>` : '') +
      (Math.abs(SOILFX.rdt - 1) > .005 ? li('Votre sol', (SOILFX.rdt >= 1 ? '+' : '−') + pct(Math.abs(SOILFX.rdt - 1)), SOILFX.rdt >= 1 ? 'pos' : 'neg') : '') +
      (V.L.sec > .005 ? li('Manque d’eau en saison sèche sans arrosage', '−'+pct(V.L.sec), 'neg') : '') +
      (V.L.pluie > .005 ? li('Excès de pluie (fruits abîmés, maladies)', '−'+pct(V.L.pluie), 'neg') : '') +
      (V.L.anim > .005 ? li(`Animaux et insectes (${esc(c.nuis)})`, '−'+pct(V.L.anim), 'neg') : '') +
      li(`<b>Récolte par an chez vous</b>, soit ${nf0.format(total(V.rdt))} ${Uq(c)} sur ${nf0.format(state.surface)} m²`, `<b>${parHa(c, V.rdt)}</b>`);
  }
  const irrRef = V.irrP, P = V.PR, per = P.pertes, own = state.overrides[c.id] && state.overrides[c.id].rdtAn != null;
  let h = li(own ? 'Votre propre rendement (vos réglages)' : `Moyenne des agriculteurs de Guyane${irrRef ? ', papaye arrosée au goutte à goutte' : ''}, pertes déjà déduites${per ? ` (${pct(per)} perdus au champ en moyenne)` : ''}`, parHa(c, V.base));
  if (!own && P.max) h += li('En Guyane, des moins bonnes aux meilleures parcelles', `${parHa(c, P.min).replace(' par hectare','')} à ${parHa(c, P.max)}`);
  if (R.note) h += `<li class="small muted"><span>${esc(R.note)}</span><span></span></li>`;
  const r = V.ratio, F = [[r.sec, V.irrig ? 'Vous arrosez en saison sèche, comparé à la moyenne de Guyane' : 'Saison sèche de votre zone, sans arrosage, comparée à la moyenne de Guyane'],
    [r.pluie, 'Mois très pluvieux de votre zone, comparés à la moyenne de Guyane'],
    [r.anim, `Animaux et insectes (${esc(c.nuis)}), pression ${esc(PRESSION_NOM[state.pression])}`], [r.sol, 'Votre sol']];
  for (const [x, t] of F) if (Math.abs(x - 1) > .005) h += li(t, sg(x), x >= 1 ? 'pos' : 'neg');
  if (V.capped) h += li('Plafonné au niveau des meilleures parcelles de Guyane', '');
  return h + li(`<b>Récolte par an chez vous</b>, soit ${nf0.format(total(V.rdt))} ${Uq(c)} sur ${nf0.format(state.surface)} m²`, `<b>${parHa(c, V.rdt)}</b>`);
}
function ensoleillement(){ return Math.round(series(state.zone).ms.reduce((a,b)=>a+b,0)/10)*10; }
function besoinsHTML(c, V){ // soleil, eau, sol : FAO Ecocrop, et la fiche Guyane pour le sol quand elle existe
  const e = ECO[c.id], R = REF[c.id], z = ZONE[state.zone], ici = series(state.zone).mp.reduce((a,b)=>a+b,0);
  if (!e) return `<p class="small muted">Pas de fiche pour ce fruit, ni en Guyane ni à la FAO. Notez ce que donnent vos palmiers dans le carnet.</p>`;
  let eau = `Idéal : ${pluieTxt(e)}${e.p ? `, soit ${nf0.format(e.p[0]/12)} à ${nf0.format(e.p[1]/12)} mm par mois en moyenne` : ''}. ${esc(z.nom)} : environ ${nf0.format(Math.round(ici/50)*50)} mm par an.`;
  if (e.p) eau += ici > e.p[1] ? ' Plus que l’idéal : choisissez un terrain qui ne garde pas l’eau.' : ici < e.p[0] ? (V.irrig ? ' Moins que l’idéal : vous arrosez, c’est bien.' : ' Moins que l’idéal : arrosez en saison sèche.') : ' C’est dans l’idéal.';
  const sol = (R && R.sol ? `${esc(R.sol)} <span class="muted">(fiche Guyane)</span><br>` : '') + `${solEco(e)} <span class="muted">(FAO)</span>.`;
  return `<dl class="besoins"><dt>Soleil</dt><dd>${soleilTxt(e)}. ${esc(z.nom)} : environ ${nf0.format(ensoleillement())} heures de soleil par an (mesurées à Cayenne-Rochambeau). La FAO ne donne pas d’heures précises, seulement plein soleil ou ombre légère.</dd>
    <dt>Eau</dt><dd>${eau}</dd><dt>Sol</dt><dd>${sol}</dd></dl>
    <p class="small muted" style="margin:8px 0 0">Sources : ${R ? (R.src === 'reunion' ? 'guide de production intégrée de mangues (La Réunion, 2009) et ' : 'Référentiel technico-économique de Guyane (Collectivité territoriale de Guyane, 2019) et ') : ''}base Ecocrop de la FAO. Le haut de la fourchette demande ces conditions, des plants sains, de l’engrais et un bon entretien.</p>`;
}

const refTxt = c => { const R = REF[c.id]; if (!R) return 'repère, pas mesuré en Guyane'; if (R.src==='reunion') return 'mesuré à La Réunion';
  return (R.min ? `de ${parHa(c, R.min).replace(' par hectare','')} à ${parHa(c, R.max)}` : `fiche ${R.fiche || 'Guyane'}`) + (R.irr ? `, arrosée ${parHa(c, R.irr.moy)}` : ''); };
/* ---------- Liste des fruits ---------- */
function renderVerger(){
  const on = state.cats.verger, rows = VERGER.map(c=>({c, V:vergerCalc(c)})).sort((a,b)=>b.V.margeAn-a.V.margeAn);
  $('#vgSub').textContent = `On plante une fois, on récolte plusieurs années. Chiffres pour ${nf0.format(state.surface)} m² en pleine production, dans vos conditions (${CONDUITE_TXT[state.conduite]}). Touchez un fruit pour le détail.`;
  $('#vgTable').innerHTML = `<thead><tr><th>Fruit</th><th class="r">1re récolte</th><th class="r">Récolte par an chez vous</th><th class="r">Gain par an</th><th class="r">Rentabilisé</th><th>Vendre à</th></tr></thead><tbody>` +
    rows.map(({c, V})=>`<tr data-crop="${c.id}"><td><span class="cat-dot" style="background:${CAT_COL.verger}"></span>${esc(nomCourt(c))}</td>
      <td class="r">${c.ans < 1 ? Math.round(c.ans*12)+' mois' : nfD(c.ans)+' an'+(c.ans>=2?'s':'')}</td><td class="r num">${nf0.format(total(V.rdt))} ${Uq(c)}${enGuyane(c) ? '' : '<span class="hbar-t small muted">pas mesuré en Guyane</span>'}</td>
      <td class="r num ${V.margeAn<0?'perte':'gain'}">${eur(total(V.margeAn))}</td><td class="r">${V.retour ? V.retour+'e année' : 'jamais'}</td><td>${esc(V.best.m.nom)}</td></tr>`).join('') + '</tbody>';
  $('#vgNote').textContent = (on ? '' : 'Les fruits sont masqués dans « Où vendre » et dans les listes : activez « Fruits et cultures pérennes » dans Mes réglages. ') +
    `Récolte par an chez vous : pour ${VERGER.filter(enGuyane).length} fruits, c’est la moyenne relevée chez les agriculteurs de Guyane (référentiel de la Collectivité territoriale de Guyane, 2019), pertes déjà déduites, puis ajustée à votre zone, à votre arrosage et à la pression des animaux et insectes. Pour les autres, c’est un repère en bonnes conditions, moins les pertes de votre zone : touchez le fruit pour voir lequel. Planter au début des pluies (${MOISL[moisPlantation().m]} dans votre zone). Prix : mercuriales DAAF quand le fruit est relevé, sinon estimation. Notez vos récoltes dans le carnet pour comparer.`;
  $('#vgBes').innerHTML = `<thead><tr><th scope="col">Fruit</th><th>Soleil</th><th class="r">Pluie idéale</th><th>Sol</th></tr></thead><tbody>` +
    VERGER.map(c=>{ const e = ECO[c.id], R = REF[c.id]; return `<tr><th scope="row"><span class="cat-bar" style="background:${CAT_COL.verger}"></span>${esc(c.nom)}</th>
      <td class="wrap">${e ? soleilTxt(e) : 'pas de fiche'}</td><td class="r num">${e ? pluieTxt(e) : 'pas de fiche'}</td>
      <td class="wrap">${R && R.sol ? esc(R.sol) : e ? solEco(e) : 'pas de fiche'}</td></tr>`; }).join('') + '</tbody>';
  $('#vgBesNote').textContent = `${ZONE[state.zone].nom} : environ ${nf0.format(Math.round(series(state.zone).mp.reduce((a,b)=>a+b,0)/50)*50)} mm de pluie et ${nf0.format(ensoleillement())} heures de soleil par an (Météo-France). Soleil et pluie : base Ecocrop de la FAO. Sol : fiche Guyane quand elle existe, sinon FAO.`;
  $('#vgHyp').innerHTML = `<thead><tr><th scope="col">Fruit</th><th class="r">1re récolte</th><th class="r">Production</th><th class="r">Plants</th><th class="r">Récolte moyenne en Guyane</th><th class="r">Prix moyen à Cayenne</th><th class="r">Mise en place</th><th class="r">Entretien par an</th><th class="r">Travail pour 100 m²</th><th>Récolte</th><th>Ennemis</th></tr></thead><tbody>` +
    VERGER.map(c=>`<tr><th scope="row"><span class="cat-bar" style="background:${CAT_COL.verger}"></span>${esc(c.nom)}<small>${esc(FAM[c.fam]||'')}</small></th>
      <td class="r num">${c.ans < 1 ? Math.round(c.ans*12)+' mois' : nfD(c.ans)+' an'+(c.ans>=2?'s':'')}</td><td class="r num">${nfD(c.vie)} ans</td>
      <td class="r num">${nf0.format(Math.round(c.d.n*10000))} par hectare<span class="hbar-t small muted">${nfD(c.d.r/100)} m entre les rangs, ${nfD(c.d.p/100)} m entre les pieds</span></td>
      <td class="r num">${parHa(c, c.rdtAn)}<span class="hbar-t small muted">${refTxt(c)}</span></td>
      <td class="r num">${nf2.format(baseEstim(c))} ${Up(c)}${DERNIER[c.id] ? `<span class="hbar-t small muted">relevé DAAF ${nf2.format(DERNIER[c.id].prix)} € le ${fd(DERNIER[c.id].d)}</span>` : '<span class="hbar-t small muted">estimation</span>'}</td>
      <td class="r num">${nf1.format(c.coutPl)} €/m²</td><td class="r num">${nf2.format(c.coutAn)} €/m²</td><td class="r num">${nf0.format(c.h)} h</td><td class="wrap">${esc(c.saison)}</td><td class="wrap">${esc(c.nuis)}</td></tr>`).join('') + '</tbody>';
}

/* ---------- Marché saturé ----------
   Signal 1 : la récolte tombe quand le prix est d'habitude bas (beaucoup de producteurs récoltent en même temps).
   Signal 2 : le dernier relevé DAAF est nettement sous celui des semaines précédentes (marché chargé en ce moment). */
const satCache = new Map(), yrCache = new Map();
function priceIdx(c, h0, h1){
  let yr = yrCache.get(c.id); if (yr == null){ let a = 0; for (let w=0; w<52; w++) a += priceW(c, MKT.cayenne, w); yr = a/52; yrCache.set(c.id, yr); }
  let s = 0, k = 0; for (let w=h0; w<=h1; w++){ s += priceW(c, MKT.cayenne, w); k++; }
  return yr > 0 && k ? (s/k)/yr : 1;
}
function daafTrend(c){
  const r = (OFFICIEL.releves||[]).filter(x=>x.produit===c.id && (!x.marche || x.marche==='guyane') && +x.prix>0).sort((a,b)=>a.date.localeCompare(b.date));
  if (r.length < 5) return null;
  const last = r[r.length-1], prev = r.slice(-9,-1), ref = prev.reduce((q,x)=>q + +x.prix, 0)/prev.length;
  if (Date.now() - new Date(last.date+'T12:00:00') > 35*864e5) return null; // relevé trop ancien pour parler du marché « en ce moment »
  return {d:new Date(last.date+'T12:00:00'), prix:+last.prix, ref, ch:+last.prix/ref - 1};
}
function saturation(s){
  const c = s.c, key = c.id+'|'+s.p; let r = satCache.get(key); if (r) return r;
  if (c.perenne){ const pi = priceIdx(c, 0, 3), tr = daafTrend(c); r = {pi, tr, harvest: pi <= .92, now: !!(tr && tr.ch <= -.12), altW:-1, alt:null}; r.on = r.harvest || r.now; satCache.set(key, r); return r; }
  const pi = priceIdx(c, s.h0, s.h1), tr = daafTrend(c);
  r = {pi, tr, harvest: pi <= .92, now: !!(tr && tr.ch <= -.12)};
  r.on = r.harvest || (r.now && s.h0 - s.p <= 10);
  if (r.on){
    let bw = -1; for (let w=Math.max(1, s.p-26); w<Math.min(52, s.p+27); w++){ if (w===s.p) continue; const g = GRID[c.id][w];
      if (g.val > 0 && priceIdx(c, g.h0, g.h1) >= 1 && (bw < 0 || g.score > GRID[c.id][bw].score)) bw = w; }
    r.altW = bw;
    const alt = visible().filter(x=>x.id!==c.id).map(x=>GRID[x.id][s.p]).filter(g=>g.val > 0 && priceIdx(g.c, g.h0, g.h1) >= 1.02).sort((a,b)=>b.score-a.score)[0];
    r.alt = alt ? alt.c : null;
  }
  satCache.set(key, r); return r;
}
const nomCourt = c => c.nom.replace(/ \(.*\)/,'');
function satText(s, r){
  const t = [];
  if (r.harvest) t.push(s.c.perenne ? `c’est la pleine saison, le prix est d’habitude ${pct(1-r.pi)} plus bas que le reste de l’année` : `la récolte tombe quand tout le monde en a, le prix est d’habitude ${pct(1-r.pi)} plus bas que le reste de l’année`);
  if (r.now && s.h0 - s.p <= 10) t.push(`le marché est chargé en ce moment, ${pct(-r.tr.ch)} moins cher que les semaines d’avant (relevé DAAF du ${fd(r.tr.d)})`);
  return t.map(x=>x.charAt(0).toUpperCase() + x.slice(1)).join('. ');
}
function satAlt(s, r){
  if (s.c.perenne) return 'Mieux : étaler les ventes sur plusieurs marchés, vendre à la ferme ou transformer (jus, confiture, sirop).';
  const a = [];
  if (r.altW >= 0) a.push(`planter ${r.altW > s.p ? 'plus tard, ' : ''}la semaine du ${fd(weekDate(r.altW))}`);
  if (r.alt) a.push(`choisir un autre légume : ${nomCourt(r.alt).toLowerCase()}`);
  return a.length ? 'Mieux : ' + a.join(', ou ') + '.' : 'Vendez en petites quantités et sur plusieurs marchés.';
}
function satChip(s){
  const r = saturation(s); if (!r.on) return '';
  return `<span class="sat"><span class="sat-ic" aria-hidden="true"></span><span><b>Marché saturé.</b> ${esc(satText(s, r))}. ${esc(satAlt(s, r))}</span></span>`;
}

/* ---------- Où vendre ---------- */
function renderVendre(){
  const vis = visible(), top = vis.map(c=>GRID[c.id][0]).sort((a,b)=>b.score-a.score)[0];
  const id = (state.vcrop && CROP[state.vcrop] && state.cats[CROP[state.vcrop].cat]) ? state.vcrop : (top ? top.c.id : vis[0].id);
  $('#vCrop').innerHTML = Object.entries(CATS).filter(([k])=>state.cats[k]).map(([k,v])=>`<optgroup label="${esc(v.nom)}">${ALL.filter(c=>c.cat===k).map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</optgroup>`).join('');
  $('#vCrop').value = id;
  const c = CROP[id], V = c.perenne ? vergerCalc(c) : null;
  const s = V ? {c, p:0, h0:0, h1:3, trips:V.trips, fuelP:V.fuelP, mk:V.mkNow, rdt:V.rdt} : GRID[id][0], sold = total(s.rdt)*state.vendu/100;
  $('#vWhen').innerHTML = V ? `Arbres en production : environ <b>${nf0.format(total(V.rdt))} ${Uq(c)} par an</b> sur ${nf0.format(state.surface)} m², dont ${nf0.format(sold)} à vendre en ${V.trips} jours de marché par an. Prix attendus ces 4 prochaines semaines.`
    : `Planté cette semaine : récolte ${esc(plage([s.h0, s.h1]))}, environ <b>${nf0.format(total(s.rdt))} kg</b>, dont ${nf0.format(sold)} kg à vendre en ${s.trips} jours de marché.`;
  const mk = s.mk.slice().sort((a,b)=>b.net-a.net), best = mk[0], carb = state.fuel==='gazole' ? 'gazole' : 'sans plomb';
  const mcard = m=>{
    const temps = Math.max(0, m.prix - m.tr - m.net);
    let trajet;
    if (m.m.local) trajet = 'Vente à la ferme, pas de trajet';
    else if (LOC.mode==='fret') trajet = `Transport ${nf2.format(FRET_KG)} €/kg et ${eur(state.place)} de place par marché`;
    else { const fuelE = 2*m.km*state.conso/100*s.fuelP; trajet = `${nf0.format(m.km)} km, soit ${eur(2*m.km*(state.conso/100*s.fuelP + state.usure) + state.place)} par jour de marché${fuelE >= .5 ? ` dont ${eur(fuelE)} de ${carb}` : ''}`; }
    const ux = U(c)==='kg' ? 'kg' : 'pièce';
    return `<li class="mcard${m===best?' best':''}">
      <span class="m-top"><span class="m-name">${esc(m.m.nom)}</span>${m===best?'<span class="badge">le meilleur</span>':''}</span>
      <span class="m-net ${m.net<0?'perte':'gain'}">${nf2.format(m.net)} €<small> ${Upar(c)} pour vous</small></span>
      <span class="m-row">Vendu ${nf2.format(m.prix)} €/${ux}${m.tr>0 || temps>.005 ? ', moins ' + [m.tr>0 ? `${nf2.format(m.tr)} € de transport` : '', temps>.005 ? `${nf2.format(temps)} € pour votre temps de vente` : ''].filter(Boolean).join(' et ') : ''}</span>
      <span class="m-row muted">${esc(trajet)}</span></li>`; };
  $('#vList').innerHTML = mk.slice(0,3).map(mcard).join(''); $('#vList2').innerHTML = mk.slice(3).map(mcard).join('');
  $('#vMore').hidden = mk.length <= 3; $('#vMoreSum').textContent = `Voir les ${mk.length-3} autres marchés`;
  const r = saturation(s);
  $('#vSat').innerHTML = r.on ? `<p class="sat big"><span class="sat-ic" aria-hidden="true"></span><span><b>Marché saturé pour ${esc(nomCourt(c).toLowerCase())}.</b> ${esc(satText(s, r))}. ${esc(satAlt(s, r))}</span></p>`
    : (r.tr ? `<p class="small muted" style="margin:0">Le ${fd(r.tr.d)}, la DAAF a relevé ${nf2.format(r.tr.prix)} ${Up(c)} en moyenne en Guyane, ${pct(Math.abs(r.tr.ch))} ${r.tr.ch>=0?'de plus':'de moins'} que les semaines d’avant${r.now ? '. Le marché est chargé en ce moment' : ''}. ${V ? 'Pas de marché saturé en vue ces prochaines semaines.' : `Pas de marché saturé en vue pour une récolte ${esc(plage([s.h0, s.h1]))}.`}</p>` : '');
  const second = mk[1], F = FUEL[state.fuel];
  $('#vNote').textContent = (second && best.net > second.net ? `À ${best.m.nom}, il vous reste environ ${eur((best.net-second.net)*sold)} de plus qu’à ${second.m.nom} ${V ? 'par an' : 'sur toute la récolte'}. ` : '') +
    (LOC.mode==='fret' ? '' : `Carburant : ${nf1.format(state.conso)} L/100 km, ${carb} à ${nf2.format(F.last.v)} €/L en ${moisCle(F.last.k)} (prix préfectoral), prolongé jusqu’à la récolte. `) +
    'Réglez votre véhicule et vos frais dans « Mes réglages ».';
}
function bestWeek(id){ const a = GRID[id]; let b = 0; for (let i=1;i<52;i++) if (a[i].score > a[b].score) b = i; return b; }
const visible = () => CULTURES.filter(c=>state.cats[c.cat]);
const total = v => v*state.surface;

/* ---------- Réglages ---------- */
function initControls(){
  $('#lieu').innerHTML = ZONES.map(z=>`<optgroup label="${esc(z.nom)}">${NODES.filter(n=>n.zone===z.id).map(n=>`<option value="${n.id}">${esc(n.nom)}</option>`).join('')}</optgroup>`).join('') + '<option value="__pos" hidden>Position choisie</option>';
  $('#cats').innerHTML = Object.entries(CATS).map(([k,v])=>`<button type="button" class="chip" data-v="${k}"><span class="cat-dot" style="background:${CAT_COL[k]}"></span>${esc(v.nom)}</button>`).join('');
  $('#dCrop').innerHTML = Object.entries(CATS).map(([k,v])=>`<optgroup label="${esc(v.nom)}">${ALL.filter(c=>c.cat===k).map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</optgroup>`).join('');
  $('#lieu').addEventListener('change', e=>{ if (e.target.value==='__pos') return; state.lieu = {mode:'node', id:e.target.value}; update(); });
  const setPos = (mode, lat, lon) => { if (!inGuyane(lat, lon)){ $('#lieuInfo').textContent = 'Cette position est hors de Guyane : choisissez votre commune dans la liste.'; return; } state.lieu = {mode, lat, lon}; update(); };
  $('#gps').addEventListener('click', ()=>{
    const fail = () => { $('#lieuInfo').textContent = 'Impossible de vous localiser ici. Ça marche dans l’appli installée sur votre téléphone. Sinon, choisissez votre commune dans la liste.'; };
    try { if (!navigator.geolocation) return fail(); $('#lieuInfo').textContent = 'Recherche de votre position, un instant.';
      navigator.geolocation.getCurrentPosition(pos=>setPos('gps', pos.coords.latitude, pos.coords.longitude), fail, {enableHighAccuracy:true, timeout:15000, maximumAge:600000}); } catch(e){ fail(); }
  });
  $('#coordGo').addEventListener('click', ()=>{ const num = v => parseFloat(String(v).replace(',','.').replace(/[^0-9.\-]/g,'')); setPos('coords', num($('#lat').value), num($('#lon').value)); });
  const seg = (id, key) => $(id).addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; state[key] = b.dataset.v; update(); });
  seg('#conduite','conduite'); seg('#fuel','fuel'); seg('#mo','mo'); seg('#metric','metric'); seg('#scenario','scenario'); seg('#pression','pression');
  $('#cats').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; const k=b.dataset.v; const on = CAT_ORD.filter(x=>state.cats[x]).length; if (k!=='verger' && state.cats[k] && on===1) return; state.cats[k] = !state.cats[k]; if (!state.cats[CROP[state.crop].cat]) state.crop = visible()[0].id; update(); });
  let t; const deb = fn => { clearTimeout(t); t = setTimeout(fn, 300); };
  const curParc = () => state.parcelles.find(q=>q.id===state.parcelle);
  $('#surface').addEventListener('input', e=>{ const v = parseFloat(e.target.value); if (v>0){ state.surface = v; const pc = curParc(); if (pc) pc.surface = v; deb(update); } });
  $('#basse').addEventListener('input', e=>{ state.basse = +e.target.value; $('#basseV').textContent = state.basse+' %'; const pc = curParc(); if (pc) pc.basse = state.basse; deb(update); });
  $('#parcSel').addEventListener('change', e=>{ state.parcelle = e.target.value; const pc = curParc(); if (pc){ state.surface = pc.surface; state.basse = pc.basse; } update(); });
  $('#plCult').innerHTML = Object.entries(CATS).map(([k,v])=>`<optgroup label="${esc(v.nom)}">${ALL.filter(c=>c.cat===k).map(c=>`<option value="${c.id}">${esc(c.nom)}</option>`).join('')}</optgroup>`).join('');
  $('#plDate').value = isoDay(new Date());
  $('#pBasse').addEventListener('input', e=> $('#pBasseV').textContent = e.target.value+' %');
  $('#parcForm').addEventListener('submit', e=>{ e.preventDefault(); const nom = $('#pNom').value.trim(), surf = parseFloat($('#pSurf').value), b = +$('#pBasse').value;
    if (!nom || !(surf>0)) return; const id = uid(); state.parcelles.push({id, nom, surface:surf, basse:b}); state.parcelle = id; state.surface = surf; state.basse = b; $('#pNom').value = ''; $('#pSurf').value = ''; update(); });
  $('#plForm').addEventListener('submit', e=>{ e.preventDefault(); const parc = $('#plParc').value, P = state.parcelles.find(q=>q.id===parc);
    if (!P){ $('#plMsg').textContent = 'Ajoutez d’abord une parcelle à gauche.'; $('#pNom').focus(); return; }
    const cult = $('#plCult').value, date = $('#plDate').value || isoDay(new Date()), surf = parseFloat($('#plSurf').value) || P.surface;
    if (CROP[cult].perenne){ const c = CROP[cult], d1 = new Date(date+'T12:00:00'); d1.setMonth(d1.getMonth() + Math.round(c.ans*12));
      state.plantations.push({id:uid(), parcelle:parc, culture:cult, date, surface:surf, recolteDate: isoDay(d1), ventes:[]});
      $('#plMsg').textContent = `C’est noté : ${c.nom} sur « ${P.nom} ». Première récolte vers ${MOISL[d1.getMonth()]} ${d1.getFullYear()}.`; update(); return; }
    const keep = {parcelle:state.parcelle, surface:state.surface, basse:state.basse};
    state.parcelle = parc; state.surface = surf; state.basse = P.basse; resolveLoc(); rotCache.clear(); priceCache.clear();
    const pw = Math.round((new Date(date+'T12:00:00') - START)/(7*86400000)), sm = aggregate(CROP[cult], pw);
    state.plantations.push({id:uid(), parcelle:parc, culture:cult, date, surface:surf, predRdt: sm.rdt/(PERSO_F[cult] ? PERSO_F[cult].f : 1), recolteDate: isoDay(weekDate(sm.h0)), ventes:[]});
    Object.assign(state, keep);
    $('#plMsg').textContent = `C’est noté : ${CROP[cult].nom} sur « ${P.nom} ». Récolte vers le ${fd(weekDate(sm.h0))}, environ ${nf0.format(sm.rdt*surf)} kg.`; update(); });
  $('#carnet').addEventListener('click', e=>{ const b = e.target.closest('[data-act]'); if (!b) return; const id = b.dataset.id, act = b.dataset.act;
    const confirm2 = () => { if (b.dataset.ok==='1') return true; b.dataset.ok = '1'; b.textContent = 'Confirmer la suppression'; return false; };
    if (act==='usep'){ const pc = state.parcelles.find(q=>q.id===id); if (pc){ state.parcelle = id; state.surface = pc.surface; state.basse = pc.basse; update(); } }
    else if (act==='delp'){ if (!confirm2()) return; state.parcelles = state.parcelles.filter(q=>q.id!==id); state.plantations = state.plantations.filter(x=>x.parcelle!==id); if (state.parcelle===id) state.parcelle = ''; update(); }
    else if (act==='delpl'){ if (!confirm2()) return; state.plantations = state.plantations.filter(x=>x.id!==id); update(); }
    else if (act==='rec'){ const kg = parseFloat(b.closest('.act').querySelector('[data-in="kg"]').value), x = state.plantations.find(q=>q.id===id); if (x && kg>=0){ x.recolteKg = kg; update(); } }
    else if (act==='vente'){ const row = b.closest('.act'), kg = parseFloat(row.querySelector('[data-in="vkg"]').value), prix = parseFloat(String(row.querySelector('[data-in="vprix"]').value).replace(',','.')), x = state.plantations.find(q=>q.id===id);
      if (x && kg>0 && prix>0){ (x.ventes = x.ventes || []).push({date:isoDay(new Date()), kg, prix, marche:row.querySelector('[data-in="vmar"]').value}); update(); } }
  });
  $('#vendu').addEventListener('input', e=>{ const v = parseFloat(e.target.value); if (v>=10 && v<=100){ state.vendu = v; deb(update); } });
  const numIn = (id, key, lo, hi) => $('#'+id).addEventListener('input', e=>{ const v = parseFloat(String(e.target.value).replace(',','.')); if (v>=lo && v<=hi){ state[key] = v; deb(update); } });
  numIn('taux','taux',0,300); numIn('conso','conso',2,60); numIn('trips','trips',1,14); numIn('place','place',0,500); numIn('usure','usure',0,2);
  $('#dCrop').addEventListener('change', e=>{ state.crop = e.target.value; state.week = 0; renderDetail(); markHeatSel(); save(); });
  $('#dWeek').addEventListener('input', e=>{ state.week = +e.target.value; renderDetail(); markHeatSel(); });
  $('#goBest').addEventListener('click', ()=>{ state.week = bestWeek(state.crop); renderDetail(); markHeatSel(); });
  $('#ycal').addEventListener('click', e=>{ const b = e.target.closest('.yc'); if (!b) return; state.week = +b.dataset.week; renderDetail(); markHeatSel(); });
  $('#dVerger').addEventListener('click', e=>{ if (!e.target.closest('#vgPlante')) return; $('#plCult').value = state.crop; $('#plDate').value = isoDay(new Date()); $('#plSurf').value = state.surface; if (state.parcelle) $('#plParc').value = state.parcelle;
    openAcc('accCarnet'); $('#carnet').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'}); (state.parcelles.length ? $('#plSurf') : $('#pNom')).focus({preventScroll:true}); });
  $('#vgTable').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = 0; renderDetail(); markHeatSel(); save(); goDetail(); });
  $('#jePlante').addEventListener('click', ()=>{ $('#plCult').value = state.crop; $('#plDate').value = isoDay(sowDay(CROP[state.crop], state.week).d); $('#plSurf').value = state.surface; if (state.parcelle) $('#plParc').value = state.parcelle;
    openAcc('accCarnet'); $('#carnet').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'}); (state.parcelles.length ? $('#plSurf') : $('#pNom')).focus({preventScroll:true}); });
  const AK = {aRdt:'rdt',aPrix:'prix',aCout:'cout',aCycle:'cycle',aAnim:'anim',aH:'h'};
  Object.keys(AK).forEach(id=>{
    $('#'+id).addEventListener('change', e=>{ const key = AK[id]; let v = parseFloat(String(e.target.value).replace(',','.'));
      const o = state.overrides[state.crop] = state.overrides[state.crop] || {};
      if (key==='anim'){ if (v>=0 && v<=90) o.anim = v/100; else delete o.anim; } else { if (v>0) o[key] = v; else delete o[key]; }
      if (!Object.keys(o).length) delete state.overrides[state.crop];
      update(); });
  });
  $('#aReset').addEventListener('click', ()=>{ delete state.overrides[state.crop]; update(); });
  $('#vCrop').addEventListener('change', e=>{ state.vcrop = e.target.value; renderVendre(); save(); });
}
function syncControls(){
  $('#lieu').value = state.lieu.mode==='node' ? state.lieu.id : '__pos';
  const dd = MARCHES.filter(m=>!m.local).map(m=>({m, d:LOC.dist[m.id]})).sort((a,b)=>a.d-b.d);
  $('#lieuInfo').textContent = LOC.mode==='fret' ? `${LOC.label}. Pas de route jusqu’à la côte, le transport par pirogue ou avion est compté ${nf2.format(FRET_KG)} €/kg. Pluie et soleil de la zone ${zone().nom}.`
    : `${LOC.label}. Marchés les plus proches : ${dd.slice(0,3).map(x=>x.m.nom+' à '+nf0.format(x.d)+' km').join(', ')}. Pluie et soleil de la zone ${zone().nom}.`;
  $('#basse').value = state.basse; $('#basseV').textContent = state.basse + ' %';
  $('#solInfo').textContent = `Près de ${LOC.near.nom}, la terre haute est surtout du ${SOLS[SOILFX.haut].nom} et la terre basse de l’${SOLS[SOILFX.bas].nom}.`;
  $('#parcSel').innerHTML = '<option value="">Nouvelle parcelle (sans historique)</option>' + state.parcelles.map(q=>`<option value="${q.id}">${esc(q.nom)} (${nf0.format(q.surface)} m²)</option>`).join('');
  $('#parcSel').value = state.parcelles.some(q=>q.id===state.parcelle) ? state.parcelle : '';
  const F = FUEL[state.fuel]; $('#fuelInfo').textContent = `${state.fuel==='gazole'?'Gazole':'Sans plomb'} à ${nf2.format(F.last.v)} € le litre en ${moisCle(F.last.k)}, prix fixé par la préfecture.`;
  for (const [id,key] of [['#conduite','conduite'],['#metric','metric'],['#scenario','scenario'],['#pression','pression'],['#fuel','fuel'],['#mo','mo']])
    document.querySelectorAll(id+' button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.v===state[key]));
  document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed', !!state.cats[b.dataset.v]));
  for (const id of ['surface','vendu','conso','trips','place','usure','taux']) if (document.activeElement !== $('#'+id)) $('#'+id).value = state[id];
  $('#semaineTxt').textContent = 'Semaine du ' + fdy(START);
  $('#scenInfo').textContent = state.scenario==='prudent'
    ? 'Les sommes affichées sont celles d’une mauvaise année. 4 années sur 5 font mieux.'
    : 'Les sommes affichées sont celles d’une année normale.';
  const cell = (k, v, sub) => `<span class="pf"><span class="pf-k">${k}</span><span class="pf-v">${esc(v)}</span>${sub ? `<span class="pf-s">${esc(sub)}</span>` : ''}</span>`;
  const parc = state.parcelles.find(q=>q.id===state.parcelle), CT = CONDUITE_TXT[state.conduite];
  $('#profil').innerHTML = cell('Lieu', LOC.label, zone().nom !== LOC.label ? 'zone ' + zone().nom : '')
    + cell('Façon de cultiver', CT.charAt(0).toUpperCase() + CT.slice(1), '')
    + cell('Surface', `${nf0.format(state.surface)} m²`, parc ? 'parcelle « ' + parc.nom + ' »' : '')
    + cell('Véhicule', `${state.fuel==='gazole'?'Diesel':'Essence'}, ${nfD(state.conso)} L aux 100 km`, `${nf2.format(FUEL[state.fuel].last.v)} € le litre en ce moment`);
  $('#metricInfo').textContent = state.metric==='mois'
    ? 'Ce que rapporte chaque mois où la terre est occupée. Pratique pour comparer une laitue (2 mois) et une igname (10 mois).'
    : 'Ce que rapporte une récolte entière, quelle que soit sa durée. Utile si la place ne manque pas.';
}

/* ---------- Cette semaine ---------- */
function mainReason(s){
  const f = [[s.L.pluie,'trop de pluie pendant la culture ou à la récolte'],[s.L.hum,'humidité élevée, risque de maladies'],[s.L.sec,'manque d’eau sans irrigation'],[s.L.chaleur,'chaleur trop forte'],[s.L.soleil,'pas assez de soleil (ciel couvert)']].sort((a,b)=>b[0]-a[0])[0];
  if (f[0] > .12) return `${f[1]} (rendement −${pct(f[0])})`;
  if (s.si < .95) return `prix bas à la récolte (${pct(s.si-1)} par rapport à la moyenne)`;
  return 'récolte à une période moins favorable';
}
function nextFav(c, from){ for (let i=0;i<30;i++){ const d = new Date(from); d.setDate(d.getDate()+i); if (moonFav(c,d)) return d; } return null; }
function sowLine(s){
  const sd = sowDay(s.c, s.p);
  if (!sd.fav){ const n = nextFav(s.c, weekDate(s.p)); return `Lune défavorable cette semaine${n?' : prochain jour favorable le '+fd(n):''}`; }
  return `Planter le ${JOURS[sd.d.getDay()]} ${fd(sd.d)} (lune ${s.c.lune==='bas'?'décroissante':'croissante'})`;
}
function riskLine(s){
  const v = state.metric==='mois' ? s.parMoisP20 : s.margeP20;
  return `<span class="risk${v<0?' bad':''}">Mauvaise année : <b class="${v<0?'perte':'gain'}">${eur(total(v))}</b>${state.metric==='mois'?'/mois':''}, à cause de : ${esc(s.cause)}</span>`;
}
function reasonShort(s){
  const f = [[s.L.pluie,'Trop de pluie'],[s.L.hum,'Trop humide, maladies'],[s.L.sec,'Trop sec sans arrosage'],[s.L.chaleur,'Trop chaud'],[s.L.soleil,'Pas assez de soleil']].sort((a,b)=>b[0]-a[0])[0];
  if (f[0] > .12) return `${f[1]} : −${pct(f[0])} de récolte`;
  if (s.si < .95) return `Prix bas à la récolte (${pct(s.si-1)})`;
  return 'Période moins favorable';
}
const causeCourte = s => s.cause.startsWith('mauvaise') ? 'météo' : (s.cause.startsWith('prix') ? 'prix bas' : 'météo et prix');
function moonShort(s){
  const sd = sowDay(s.c, s.p);
  if (sd.fav) return `Lune : planter le ${JOURS[sd.d.getDay()].slice(0,3)}. ${fd(sd.d)}`;
  const n = nextFav(s.c, weekDate(s.p)); return n ? `Lune : attendre le ${fd(n)}` : 'Lune : pas de jour favorable proche';
}
const eurC = v => `<span class="${v<0?'perte':'gain'}">${eur(v)}</span>`;
function renderNow(){
  const vis = visible();
  const sims = vis.map(c=>GRID[c.id][0]).sort((a,b)=>b.score-a.score);
  const top = sims.filter(s=>s.val>0).slice(0,6);
  $('#nowTitle').textContent = 'À planter la semaine du ' + fd(START);
  $('#nowSub').textContent = `${LOC.label}, ${CONDUITE_TXT[state.conduite]}, ${nf0.format(state.surface)} m²${state.scenario==='prudent'?', en mode prudent':''}. Touchez un légume pour tout savoir.`;
  const parMois = state.metric==='mois';
  const card = (s,i)=>{ const v = parMois ? s.parMois : s.marge, p20 = parMois ? s.parMoisP20 : s.margeP20, cls = s.rentables>=8?'ok':s.rentables>=6?'mid':'no';
    return `<button type="button" class="rcard" data-crop="${s.c.id}" style="--cc:${CAT_COL[s.c.cat]}">
      <span class="rc-top"><span class="rc-rank">${i+1}</span><span class="rc-name">${esc(s.c.nom)}</span><span class="cat-tag">${esc(CATS[s.c.cat].nom)}</span></span>
      <span class="rc-money"><span class="rc-big ${v<0?'perte':'gain'}">${eur(total(v))}</span><span class="rc-unit">${parMois?'par mois':'sur la culture'}</span></span>
      <span class="rc-sub"><span>${parMois ? eurC(total(s.marge))+' sur toute la culture' : eurC(total(s.parMois))+' par mois'}</span><span class="verdict ${cls}">Rentable ${s.rentables} ans sur 10</span></span>
      <span class="rc-facts">
        <span><span class="k">Récolte</span>du ${fd(weekDate(s.h0))} au ${fd(weekDate(s.h1+1))}</span>
        <span><span class="k">Vendre à</span>${esc(s.best.m.nom)}, ${nf2.format(s.best.prix)} €/kg</span>
      </span>
      ${satChip(s)}${pestChip(s.c)}
      <span class="rc-foot">
        <span>${moonSVG(moonAge(sowDay(s.c,0).d),13)} ${esc(moonShort(s))}</span>
        <span><span>Mauvaise année : ${eurC(total(p20))}${parMois?' par mois':''} (${esc(causeCourte(s))})</span></span>
        ${(()=>{ const bw = bestWeek(s.c.id), bv = GRID[s.c.id][bw].val; return bw > 0 && bv > s.val*1.4 ? `<span class="rc-mieux">Encore mieux vers le ${fd(weekDate(bw))}</span>` : ''; })()}
      </span>
    </button>`; };
  $('#recoList').innerHTML = top.length ? top.slice(0,3).map(card).join('') : '<p class="muted">Aucune culture rentable cette semaine avec ces réglages. Essayez une autre façon de cultiver ou regardez le calendrier.</p>';
  $('#recoList2').innerHTML = top.slice(3).map((s,i)=>card(s,i+3)).join('');
  $('#recoMore').hidden = top.length <= 3; $('#recoMoreSum').textContent = top.length > 4 ? `Voir ${top.length-3} autres légumes rentables` : 'Voir un autre légume rentable';
  const shown = new Set(top.map(s=>s.c.id));
  const cand = vis.filter(c=>!shown.has(c.id)).map(c=>{ const now = GRID[c.id][0], bw = bestWeek(c.id), best = GRID[c.id][bw]; return {now, bw, best, rel: best.val>0 ? (best.val-now.val)/best.val : 0}; })
    .filter(x=>x.best.val>0 && x.rel>.4).sort((a,b)=>b.rel-a.rel).slice(0,4);
  $('#avoidList').innerHTML = cand.length ? cand.map(x=>`<li><button type="button" class="acard" data-crop="${x.now.c.id}" style="--cc:${CAT_COL[x.now.c.cat]}">
      <span class="rc-top"><span class="a-name">${esc(x.now.c.nom)}</span><span class="cat-tag">${esc(CATS[x.now.c.cat].nom)}</span></span>
      <span class="a-why">${esc(reasonShort(x.now))}</span>
      <span class="a-best">Meilleure période : vers le <b>${fd(weekDate(x.bw))}</b></span>
      <span class="a-cmp">${eurC(total(x.best.val))} au lieu de ${eurC(total(x.now.val))}${parMois?' par mois':''}</span>
      ${satChip(x.now)}
    </button></li>`).join('')
    : '<li class="small muted">Rien à éviter particulièrement cette semaine.</li>';
}

/* ---------- Calendrier ---------- */
const seuilZero = maxAbs => Math.max(10, maxAbs*.003); // en dessous : « ≈ 0 »
function colorFor(v, maxAbs){
  if (!isFinite(v) || maxAbs<=0) return 'var(--cell-0)';
  if (Math.abs(v) < seuilZero(maxAbs)) return 'var(--cell-0)';
  const t = v/maxAbs, a = Math.sqrt(Math.abs(t)); // échelle racine : les petits gains restent visibles à côté des très gros
  const step = a < .2 ? 1 : a < .4 ? 2 : a < .6 ? 3 : a < .8 ? 4 : 5;
  return `var(--${t>0?'p':'n'}${step})`;
}
function renderHeat(){
  const vis = visible(); let mx = 0, mn = 0;
  vis.forEach(c=>GRID[c.id].forEach(s=>{ const v = total(s.val); mx = Math.max(mx, Math.abs(v)); mn = Math.min(mn, v); }));
  let h = '<div></div>';
  for (let w=0; w<52; w++){ const d = weekDate(w), pv = weekDate(w-1); h += `<div class="mlabel">${((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) ? MOIS[d.getMonth()] : ''}</div>`; }
  for (const [k,v] of Object.entries(CATS)){
    const cs = vis.filter(c=>c.cat===k); if (!cs.length) continue;
    h += `<div class="grp"><span class="cat-dot" style="background:${CAT_COL[k]}"></span>${esc(v.nom)}</div>`;
    for (const c of cs){
      const bw = bestWeek(c.id);
      h += `<button type="button" class="rlabel" data-crop="${c.id}" style="--cc:${CAT_COL[k]}">${esc(c.nom)}</button>`;
      GRID[c.id].forEach((s,w)=>{ h += `<div class="c${w===bw?' best':''}" data-crop="${c.id}" data-week="${w}" style="background:${colorFor(total(s.val),mx)}"></div>`; });
    }
  }
  $('#heat').innerHTML = h; markHeatSel();
  const lab = (state.metric==='mois' ? 'Marge par mois de terrain occupé' : 'Marge par récolte') + (state.scenario==='prudent' ? ', année difficile' : ', année normale');
  $('#heatLegend').innerHTML = `<span>${lab} (${nf0.format(state.surface)} m²) :</span>
    ${mn<0?`<span class="sw"><i style="background:var(--n5)"></i><i style="background:var(--n3)"></i><i style="background:var(--n1)"></i></span><span>perte jusqu'à <b class="perte">${eur(mn)}</b></span>`:''}
    <span class="sw"><i style="background:var(--cell-0)"></i></span><span>≈ 0 (moins de ${eur(seuilZero(Math.max(mx, -mn)))})</span>
    <span class="sw"><i style="background:var(--p1)"></i><i style="background:var(--p3)"></i><i style="background:var(--p5)"></i></span><span>gain jusqu'à <b class="gain">${eur(mx)}</b></span>
    <span><span class="bestmk"></span>meilleure semaine</span>`;
}
function markHeatSel(){
  document.querySelectorAll('#heat .c.sel').forEach(el=>el.classList.remove('sel'));
  const el = document.querySelector(`#heat .c[data-crop="${state.crop}"][data-week="${state.week}"]`); if (el) el.classList.add('sel');
  document.querySelectorAll('#heat .rlabel').forEach(b=>{ if (b.dataset.crop===state.crop) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); });
}

/* ---------- Détail ---------- */
function niceStep(range){ const raw = range/4; const p = Math.pow(10, Math.floor(Math.log10(raw||1))); const n = raw/p; return (n<1.5?1:n<3?2:n<7?5:10)*p; }
/* ---------- Plan de l'année : que planter, où et quand pour gagner le plus ---------- */
/* Associations et successions : conseils agronomiques courants en maraîchage tropical */
const ASSOC = [
  {c:['mais','haricot','giraumon'], t:'Maïs, haricot et giraumon', x:'le haricot grimpe sur le maïs et enrichit le sol en azote, le giraumon couvre le sol et garde la fraîcheur.'},
  {c:['tomate','cive'], t:'Tomate et cive', x:'la cive en bordure occupe l’espace entre les pieds et gêne une partie des insectes.'},
  {c:['chou','chou_chinois','persil','cive'], t:'Choux avec cive ou persil', x:'leur odeur éloigne en partie les papillons dont les chenilles mangent les choux.'},
  {c:['laitue','gombo','mais'], t:'Laitue à l’ombre du gombo ou du maïs', x:'en saison sèche, la laitue souffre moins de la chaleur sous une culture haute.'},
  {c:['manioc','patate'], t:'Manioc et patate douce', x:'la patate douce entre les rangs couvre le sol et limite les mauvaises herbes.'},
  {c:['aubergine','poivron','piment','piment_veg','haricot'], t:'Solanacées puis haricot', x:'après tomate, poivron, aubergine ou piment, un haricot repose la terre. Pas d’autre légume de cette famille au même endroit avant 2 ans.'},
  {c:['haricot','haricot_vert','tomate','chou','concombre','courgette','mais'], t:'Haricot avant un légume gourmand', x:'le haricot laisse de l’azote dans le sol : tomate, chou, concombre, courgette ou maïs planté derrière en profite.'},
  {c:['manioc','patate','igname','igname_jaune','igname_violet','laitue','packchoi','radis','navet','cive'], t:'Racines profondes, puis racines courtes', x:'manioc, patate douce ou igname vont chercher des éléments en profondeur et en laissent dans leurs résidus : une salade, un pak-choï, des radis ou de la cive derrière en profitent.'},
  {c:CUCURB, t:'Pas deux cucurbitacées à la suite', x:'concombres, courgette, giraumon, melon, pastèque, christophine et sorossi ont les mêmes mouches et nématodes : laissez 6 mois à un an entre deux, et ne les plantez pas à côté d’une planche en fin de récolte.'},
  {c:['chou','chou_chinois','packchoi','navet','radis'], t:'Choux, pak-choï, navet et radis', x:'ils ont les mêmes chenilles et altises : ne les enchaînez pas sur la même planche et ne semez pas à côté d’une planche infestée.'}
];
const rotPen = (prev, c) => suite(prev, c, 0).pen; // même règle que la rotation du carnet
const BONS_DE = {}; BONS.forEach(b=>b.c.forEach(id=>{ (BONS_DE[id] = BONS_DE[id] || []).push(...b.c.filter(o=>o!==id)); }));
const RAV_VOIS = {}; CULTURES.forEach(c=>{ RAV_VOIS[c.id] = new Set(CULTURES.filter(o=>o.id!==c.id && o.fam!==c.fam && ravCommuns(c, o, true).length).map(o=>o.id)); }); // insectes qui volent d'une planche à l'autre
const CAT_ORD = ['feuille','fruit','courge','racine'];
function buildPlan(mode){
  const N = 52, beds = state.planches, bedM2 = state.surface/beds, cats = CAT_ORD.filter(k=>state.cats[k]), used = {};
  const occH = Array.from({length:N},()=>new Set()), occF = Array.from({length:N},()=>new Set()), occC = Array.from({length:N},()=>new Set()), out = [];
  for (let b=0; b<beds; b++){
    const memo = new Map(), cands = mode==='mix' && cats.length ? visible().filter(c=>c.cat===cats[b % cats.length]) : visible();
    const val = (c, p, prev) => {
      const s = GRID[c.id][p], base = state.scenario==='prudent' ? s.margeP20 : s.marge;
      let v = base - rotPen(prev, c)*s.recette, oh = 0, of = 0, oe = 0, oa = 0;
      const ens = RAV_VOIS[c.id], amis = BONS_DE[c.id] || [], dur = s.h1-p+1;
      for (let w=s.h0; w<=Math.min(N-1, s.h1); w++) if (occH[w].has(c.id)) oh++;
      for (let w=p; w<=Math.min(N-1, s.h1); w++){ if (occF[w].has(c.fam)) of++; let e = false, a = false;
        for (const id of occC[w]){ if (!e && ens.has(id)) e = true; if (!a && amis.includes(id)) a = true; } if (e) oe++; if (a) oa++; }
      // étaler les récoltes, ne pas inonder le marché d'un même légume, ne pas tout miser sur une famille,
      // ne pas mettre côte à côte des légumes qui ont les mêmes ennemis, rapprocher les bons voisins
      v -= .35*s.recette*oh/c.recS + .08*s.recette*of/dur + .06*s.recette*oe/dur - .03*s.recette*oa/dur + .08*s.recette*(used[c.id]||0);
      return v*Math.min(1, (N-p)/(s.h1-p+1));
    };
    const f = (w, prevId) => {
      if (w >= N) return {v:0, st:[]};
      const key = w+'|'+prevId; if (memo.has(key)) return memo.get(key);
      let best = f(w+1, prevId); const prev = prevId ? CROP[prevId] : null;
      for (const c of cands){ const s = GRID[c.id][w], v = val(c, w, prev); if (!(v > 0)) continue;
        const nx = f(s.h1+1, c.id); if (v + nx.v > best.v){ const base = state.scenario==='prudent' ? s.margeP20 : s.marge, eco = base - rotPen(prev, c)*s.recette;
          best = {v:v+nx.v, st:[{c, p:w, h0:s.h0, h1:s.h1, v, eco, eco12: eco*Math.min(1, (N-w)/(s.h1-w+1)), s}].concat(nx.st)}; } }
      memo.set(key, best); return best;
    };
    const r = f(0, '');
    r.st = r.st.map((x,i,a)=>Object.assign({}, x, {prev: i ? a[i-1].c : null}));
    r.st.forEach(x=>{ used[x.c.id] = (used[x.c.id]||0) + 1; for (let w=x.h0; w<=Math.min(N-1,x.h1); w++) occH[w].add(x.c.id); for (let w=x.p; w<=Math.min(N-1,x.h1); w++){ occF[w].add(x.c.fam); occC[w].add(x.c.id); } });
    out.push({bed:b, m2:bedM2, cat: mode==='mix' && cats.length ? cats[b % cats.length] : null, steps:r.st, v:r.v, eco12:r.st.reduce((q,x)=>q+x.eco12,0)});
  }
  return {beds:out, m2:bedM2, tot:out.reduce((q,b)=>q + b.eco12*b.m2, 0)};
}
function renderPlanAnnee(){
  const P = buildPlan(state.planMode), O = buildPlan(state.planMode==='max' ? 'mix' : 'max'), N = 52;
  document.querySelectorAll('#paBeds button').forEach(b=>b.setAttribute('aria-pressed', +b.dataset.v===state.planches));
  document.querySelectorAll('#paMode button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.v===state.planMode));
  const all = P.beds.flatMap(b=>b.steps.map(x=>Object.assign({bed:b.bed, m2:b.m2}, x))).sort((a,b)=>a.p-b.p || a.bed-b.bed);
  const tot = P.tot, weeksH = new Set(), crops = new Set();
  all.forEach(x=>{ crops.add(x.c.id); for (let w=x.h0; w<=Math.min(N-1,x.h1); w++) weeksH.add(w); });
  $('#paSub').textContent = `Quoi planter sur vos ${nf0.format(state.surface)} m² pendant les 12 prochains mois, planche par planche, en alternant les familles et en étalant les récoltes.`;
  $('#paSum').innerHTML = `<div><span class="k">Gain sur 12 mois</span><span class="v ${tot<0?'perte':'gain'}">${eur(tot)}</span><span class="s">environ ${eur(tot/12)} par mois</span></div>
    <div><span class="k">Récoltes à vendre</span><span class="v">${weeksH.size} semaines</span><span class="s">sur 52, pour un revenu plus régulier</span></div>
    <div><span class="k">Légumes</span><span class="v">${crops.size}</span><span class="s">${[...crops].map(id=>esc(CROP[id].nom.replace(/ \(.*\)/,''))).join(', ')}</span></div>`;
  const cats = CAT_ORD.filter(k=>state.cats[k]);
  $('#paWhy').innerHTML = state.planMode==='max'
    ? `<b>Comment ce plan est choisi.</b> Pour chaque planche, l’appli essaie toutes les suites de légumes possibles sur 12 mois et garde celle qui rapporte le plus, avec les mêmes calculs que le reste de l’appli (météo réelle, El Niño, soleil, prix DAAF, transport, travail). Des règles s’ajoutent : ne pas replanter au même endroit un légume de la même famille ou qui a les mêmes ennemis (rotation), planter après un haricot les légumes gourmands, éloigner les planches qui attirent les mêmes insectes, décaler les récoltes d’un même légume entre les planches et ne pas mettre trop souvent le même légume, pour ne pas inonder le marché.`
    : `<b>Comment ce plan est choisi.</b> Chaque planche reçoit une seule famille : ${cats.map((k,i)=>`planche ${i+1} ${esc(CATS[k].court)}`).join(', ')}${state.planches > cats.length ? ', puis on recommence' : ''}. Sur chaque planche, l’appli garde la suite de légumes de cette famille qui rapporte le plus sur 12 mois (météo réelle, El Niño, soleil, prix DAAF, transport, travail), en respectant la rotation. Varier répartit les risques : une maladie, une mauvaise saison ou un prix qui s’effondre ne touche qu’une partie de vos cultures, et vous avez des produits différents à vendre.`;
  const diff = O.tot - tot;
  $('#paCmp').innerHTML = state.planMode==='max'
    ? `Avec l’objectif « Varier les cultures » (une famille par planche), le plan rapporterait ${eurC(O.tot)}, soit ${pct(Math.abs(diff)/Math.max(1,tot))} de ${diff<0?'moins':'plus'}, mais les risques (maladie, prix qui chute) seraient mieux répartis.`
    : `Le plan « gagner le plus » rapporterait ${eurC(O.tot)}, soit ${pct(Math.abs(diff)/Math.max(1,Math.abs(tot)))} de ${diff>0?'plus':'moins'}, mais avec moins de légumes différents et donc plus de risques.`;
  // Frise
  let g = '';
  P.beds.forEach((b,i)=>{ const row = i+1;
    g += `<span class="lbl" style="grid-column:1;grid-row:${row}">Planche ${i+1}<small>${nf0.format(b.m2)} m²${b.cat ? ', '+esc(CATS[b.cat].court) : ''}</small></span><div class="track" style="grid-row:${row}"></div>`;
    b.steps.forEach(x=>{ const e = Math.min(N-1, x.h1), gp = Math.max(0, Math.min(100, (x.h0-x.p)/(e-x.p+1)*100));
      g += `<button type="button" class="gb" data-crop="${x.c.id}" data-week="${x.p}" style="grid-column:${x.p+2} / ${e+3};grid-row:${row};--cc:${CAT_COL[x.c.cat]};--g:${gp.toFixed(0)}%" title="${esc(x.c.nom)} : planter le ${fd(weekDate(x.p))}, récolte ${plage([x.h0,x.h1])}"><span>${esc(x.c.nom.replace(/ \(.*\)/,''))}</span></button>`; }); });
  const mr = P.beds.length + 1;
  for (let w=0; w<N; w++){ const d = weekDate(w), pv = weekDate(w-1); if ((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) g += `<span class="mo" style="grid-column:${w+2} / span 4;grid-row:${mr}">${MOIS[d.getMonth()]}</span>`; }
  $('#paGantt').innerHTML = g;
  // Étapes
  const stepLi = x=>`<li data-crop="${x.c.id}" data-week="${x.p}" style="--cc:${CAT_COL[x.c.cat]}"><div class="when">${x.p===0?'Cette semaine':'Semaine du '+fd(weekDate(x.p))}, planche ${x.bed+1}</div>
      <div class="what">Planter <b>${esc(x.c.nom)}</b> sur ${nf0.format(x.m2)} m²${DENS[x.c.id] ? ` : environ ${nf0.format(nbPl(x.c, x.m2))} ${esc(DENS[x.c.id].u)}` : ''}</div>
      ${DENS[x.c.id] ? `<div class="det">${esc(ecart(x.c))}</div>` : ''}
      <div class="det">Récolte ${plage([x.h0, x.h1])}, environ ${nf0.format(x.s.rdt*x.m2)} kg à vendre à ${esc(x.s.best.m.nom)}. Gain ${eurC(x.eco*x.m2)}</div>
      ${x.prev ? `<div class="det">${esc(suiteTxt(x.prev, x.c))}</div>` : ''}${voisPlan(x)}</li>`;
  function voisPlan(x){ // ce qui pousse sur les autres planches en même temps
    const o = all.filter(y=>y.bed!==x.bed && y.p <= x.h1 && x.p <= y.h1), amis = BONS_DE[x.c.id] || [];
    const a = [...new Set(o.filter(y=>amis.includes(y.c.id)).map(y=>nomL(y.c)))], e = [...new Set(o.filter(y=>RAV_VOIS[x.c.id].has(y.c.id)).map(y=>nomL(y.c)))];
    return (a.length ? `<div class="det">Bon voisin sur une autre planche : ${esc(a.join(', '))}.</div>` : '') + (e.length ? `<div class="det">Mêmes ennemis que ${esc(e.join(', '))} sur une autre planche au même moment : laissez de la distance entre les deux.</div>` : '');
  }
  const NS = 6;
  $('#paSteps').innerHTML = all.length ? all.slice(0,NS).map(stepLi).join('') : '<li>Aucune culture rentable avec ces réglages.</li>';
  $('#paMore').hidden = all.length <= NS; $('#paMoreSum').textContent = `Voir les ${all.length-NS} étapes suivantes`;
  $('#paSteps2').innerHTML = all.slice(NS).map(stepLi).join('');
  // Classement
  const top = visible().map(c=>{ const arr = GRID[c.id], bw = bestWeek(c.id), s = arr[bw]; return {c, bw, s, v:s.parMois}; }).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).slice(0,8);
  $('#paTop').innerHTML = `<thead><tr><th>Légume</th><th>Planter vers</th><th>Récolte dès</th><th class="r">Par mois</th></tr></thead><tbody>` +
    top.map(x=>`<tr data-crop="${x.c.id}" data-week="${x.bw}"><td><span class="cat-dot" style="background:${CAT_COL[x.c.cat]}"></span>${esc(x.c.nom.replace(/ \(.*\)/,''))}</td><td>${fd(weekDate(x.bw))}</td><td>${fd(weekDate(x.s.h0))}</td><td class="r num gain">${eur(total(x.s.parMois))}</td></tr>`).join('') + '</tbody>';
  // Associations utiles pour ce plan
  const inPlan = new Set(all.map(x=>x.c.id));
  const duo = BONS.filter(b=>b.c.every(id=>inPlan.has(id))).map(b=>`<li><b>${esc(b.c.map(id=>nomCourt(CROP[id])).join(' et '))}</b> : ${esc(b.x)}.</li>`);
  const as = ASSOC.filter(a=>a.c.some(id=>inPlan.has(id))).map(a=>`<li><b>${esc(a.t)}</b> : ${esc(a.x)}</li>`);
  $('#paAssoc').innerHTML = duo.concat(as.length ? as : ASSOC.slice(0,3).map(a=>`<li><b>${esc(a.t)}</b> : ${esc(a.x)}</li>`)).slice(0,6).join('') +
    '<li class="small muted">Le plan évite de replanter au même endroit un légume de la même famille ou qui a les mêmes ennemis du sol, sépare les planches qui attirent les mêmes insectes, profite de l’azote laissé par les haricots et étale les récoltes pour ne pas inonder le marché. Vérifiez que vos acheteurs peuvent prendre les quantités indiquées.</li>';
}

/* ---------- Quand planter : réponse simple ---------- */
const CLS_TXT = {bon:'Bon moment', pos:'Possible', peu:'Rapporte peu', evit:'À éviter'};
function classes(arr){ // à éviter = on perd de l'argent ou trop risqué (comme le marron du grand tableau) ; rapporte peu = moins d'un quart du meilleur moment
  const vmax = Math.max(...arr.map(x=>x.val));
  return arr.map(x=> (x.val <= 0 || x.rentables <= 5) ? 'evit' : x.val < .25*vmax ? 'peu' : (x.val >= .7*vmax && x.rentables >= 8 ? 'bon' : 'pos'));
}
function runs(ok){ // plages de semaines consécutives (l'année boucle : fin et début se rejoignent)
  const out = []; let a = -1;
  for (let w=0; w<=52; w++){ if (w<52 && ok[w]){ if (a<0) a = w; } else if (a>=0){ out.push([a, w-1]); a = -1; } }
  if (out.length > 1 && out[0][0]===0 && out[out.length-1][1]===51){ const last = out.pop(); out[0] = [last[0], out[0][1] + 52]; }
  return out;
}
const inRun = (r, w) => (w >= r[0] && w <= r[1]) || (w+52 >= r[0] && w+52 <= r[1]);
const wd = w => weekDate(w);
const pt = t => /\.$/.test(t) ? t : t + '.';
const plage = r => r[0]===r[1] ? `la semaine du ${fd(wd(r[0]))}` : `du ${fd(wd(r[0]))} au ${fd(new Date(wd(r[1]).getTime()+6*864e5))}`;
function renderPlan(c, arr, s, bw){
  const parMois = state.metric==='mois', unit = parMois ? ' par mois' : ' sur la culture';
  const vmax = Math.max(...arr.map(x=>x.val)), cls = classes(arr);
  const at = w => arr[((w%52)+52)%52];
  let h = '';
  if (vmax <= 0){
    h += `<div class="pcard evit"><div class="k">Meilleur bénéfice</div><div class="big">Pas rentable cette année</div><div class="t">Dans vos conditions, ce légume coûte plus qu’il ne rapporte quelle que soit la semaine de plantation.</div></div>`;
  } else {
    const top = runs(arr.map(x=>x.val >= .85*vmax)).map(r=>{ let pk = r[0]; for (let w=r[0]; w<=r[1]; w++) if (at(w).val > at(pk).val) pk = w; return {r, pk:((pk%52)+52)%52, v:at(pk).val}; }).sort((a,b)=>b.v-a.v);
    const main = top.find(t=>inRun(t.r, bw)) || top[0], other = top.find(t=>t!==main);
    const hs = at(main.r[0]), heH1 = at(main.r[1]).h1 + (main.r[1] >= 52 ? 52 : 0);
    h += `<div class="pcard best"><div class="k">Meilleur bénéfice</div><div class="big">Planter ${plage(main.r)}</div>
      <div class="t">Récolte ${pt(plage([hs.h0, heH1]))} Vous gagnez environ <b class="gain">${eur(total(main.v))}</b>${unit}, rentable ${at(main.pk).rentables} ans sur 10.</div>
      ${other ? `<div class="s">Autre bonne période : planter ${plage(other.r)} (environ ${eur(total(other.v))}${unit}).</div>` : ''}</div>`;
    // Plus grosse récolte (kilos)
    const rmax = Math.max(...arr.map(x=>x.rdt)); let wk = 0; arr.forEach((x,i)=>{ if (x.rdt > arr[wk].rdt) wk = i; });
    const rr = runs(arr.map(x=>x.rdt >= .95*rmax)).find(r=>inRun(r, wk)) || [wk, wk];
    const same = inRun(main.r, wk) || inRun(rr, main.pk);
    h += `<div class="pcard kg"><div class="k">Plus grosse récolte</div><div class="big">Planter ${plage(rr)}</div>
      <div class="t">Environ <b>${nf0.format(total(arr[wk].rdt))} kg</b> pour ${nf0.format(state.surface)} m², récoltés ${pt(plage([arr[wk].h0, arr[wk].h1]))}</div>
      <div class="s">${same ? 'C’est aussi la période du meilleur bénéfice.' : `Mais à ce moment-là, tout le monde récolte et les prix baissent : vous gagnez environ ${eur(total(arr[wk].val))}${unit}, moins qu’au meilleur moment.`}</div></div>`;
  }
  // Pour Pâques : planter pour vendre les deux semaines avant la fête
  const fq = hausseFete(c, 'pq');
  if (fq > 1.04){
    const win = []; for (let w=0; w<60; w++) if (feteDe(midWeek(w))==='pq') win.push(w);
    let bp = -1, bo = 0;
    arr.forEach((x,p)=>{ let o = 0; for (const w of win) if (w>=x.h0 && w<=x.h1) o++; if (o > bo || (o && o===bo && x.val > arr[bp].val)){ bo = o; bp = p; } });
    if (bp >= 0 && arr[bp].val > 0){ const x = arr[bp], e = paquesDe(midWeek(win[0]).getFullYear()), ans = FETE[c.id] && FETE[c.id].pqAns;
      h += `<div class="pcard fete"><div class="k">Pour Pâques, le ${fd(e)}</div><div class="big">Planter ${plage([bp,bp])}</div>
        <div class="t">Récolte ${pt(plage([x.h0, x.h1]))} Vous vendez pendant les deux semaines avant Pâques, quand le prix monte de ${pct(fq-1)} pour le bouillon d’awara${ans ? ` (relevé de la DAAF à Pâques ${ans.join(' et ')})` : ' (estimation)'}.</div>
        <div class="s">Vous gagnez environ ${eur(total(x.val))}${unit}${x.val < vmax*.98 ? `, contre ${eur(total(vmax))} au meilleur moment de l’année` : ', c’est aussi le meilleur moment de l’année'}.</div></div>`; }
  }
  // À éviter
  const ev = runs(cls.map(k=>k==='evit')).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])), pe = runs(cls.map(k=>k==='peu')).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
  const midOf = r => at(Math.round((r[0]+r[1])/2));
  if (ev.length){ const r = ev[0], mid = midOf(r);
    h += `<div class="pcard evit"><div class="k">À éviter</div><div class="big">Planter ${plage(r)}</div>
      <div class="t">${esc(reasonShort(mid))}${mid.val < 0 ? ', vous perdez de l’argent' : ', rentable seulement ' + mid.rentables + ' ans sur 10'}.</div>${ev.length>1 ? `<div class="s">Aussi à éviter : ${pt(ev.slice(1,3).map(plage).join(' ; '))}</div>` : ''}${pe.length ? `<div class="s">Rapporte peu : planter ${pt(plage(pe[0]))}</div>` : ''}</div>`;
  } else if (pe.length){ const r = pe[0], mid = midOf(r);
    h += `<div class="pcard peu"><div class="k">Moins bon moment</div><div class="big">Planter ${plage(r)}</div>
      <div class="t">${esc(reasonShort(mid))}. Vous gagnez encore environ ${eur(total(mid.val))}${unit}, mais ${eur(total(vmax))} au meilleur moment.</div>${pe.length>1 ? `<div class="s">Rapporte peu aussi : planter ${pt(pe.slice(1,3).map(plage).join(' ; '))}</div>` : ''}</div>`;
  } else h += `<div class="pcard"><div class="k">À éviter</div><div class="big">Rien à éviter</div><div class="t">Ce légume rapporte bien quelle que soit la semaine de plantation dans vos conditions.</div></div>`;
  $('#plan').innerHTML = h;
  // Calendrier de plantation : planter / récolter / mois
  const cw = n => `grid-column:${n+2}`;
  let y = '<span class="lbl" style="grid-column:1;grid-row:1">Planter</span>';
  arr.forEach((x,w)=>{ y += `<button type="button" class="yc ${cls[w]}${w===state.week?' sel':''}${w===bw?' best':''}" data-week="${w}" style="${cw(w)};grid-row:1" aria-label="Planter la semaine du ${fd(weekDate(w))} : ${CLS_TXT[cls[w]]}, ${eur(total(x.val))}${unit}"></button>`; });
  y += '<span class="lbl" style="grid-column:1;grid-row:2">Récolter</span>';
  const a0 = Math.min(51, s.h0), a1 = Math.min(51, s.h1);
  if (s.h0 <= 51) y += `<div class="yh" style="grid-column:${a0+2} / ${a1+3};grid-row:2">${a1-a0 >= 4 ? 'récolte' : ''}</div>`;
  else y += `<span class="small muted" style="grid-column:2 / 54;grid-row:2">récolte dans plus d’un an (${fd(weekDate(s.h0))})</span>`;
  for (let w=0; w<52; w++){ const d = weekDate(w), pv = weekDate(w-1); if ((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) y += `<span class="mo" style="grid-column:${w+2} / span 4;grid-row:3">${MOIS[d.getMonth()]}</span>`; }
  $('#ycal').innerHTML = y;
  // Semaine choisie
  const k = cls[state.week], box = document.querySelector('.choice');
  box.classList.toggle('evit', k==='evit'); box.classList.toggle('pos', k==='pos'); box.classList.toggle('peu', k==='peu');
  $('#chK').textContent = state.week===0 ? 'Si vous plantez cette semaine' : `Si vous plantez la semaine du ${fd(weekDate(state.week))}`;
  $('#chV').className = 'verdict ' + (k==='bon' ? 'bon' : k==='pos' ? 'pos' : k==='peu' ? 'faible' : 'no'); $('#chV').textContent = CLS_TXT[k];
  $('#chVal').className = 'rc-big ' + (s.val<0 ? 'perte' : 'gain'); $('#chVal').textContent = eur(total(s.val)); $('#chUnit').textContent = unit.trim();
  $('#chTxt').innerHTML = (DENS[c.id] ? `<b>Planter</b> : ${esc(densTxt(c, state.surface))}.<br>` : '') + `Récolte ${plage([s.h0, s.h1])}, ${nf0.format(total(s.rdt))} kg à vendre à ${esc(s.best.m.nom)} (${nf2.format(s.best.prix)} €/kg). Rentable ${s.rentables} ans sur 10.` +
    (state.week!==bw && vmax > 0 ? `<br>Au meilleur moment, vous gagneriez environ ${eurC(total(arr[bw].val))}${unit}.` : '') +
    (()=>{ const r = saturation(s); return r.on ? `<br><b>Alerte marché saturé.</b> ${esc(satText(s, r))}. ${esc(satAlt(s, r))}` : ''; })();
  $('#goBest').hidden = state.week===bw;
  $('#moreSum').textContent = `Tous les chiffres pour une plantation la semaine du ${fd(weekDate(state.week))}`;
}
function renderDetail(){
  const c = CROP[state.crop];
  $('#dCrop').value = c.id; $('#dCat').innerHTML = `<span class="cat-tag" style="--cc:${CAT_COL[c.cat]}">${esc(CATS[c.cat].nom)}</span>`;
  $('#dAnn').hidden = !!c.perenne; $('#dVerger').hidden = !c.perenne;
  if (c.perenne){ $('#dTitle').textContent = `${c.nom} : quand planter, quand ça rapporte ?`; renderVergerDetail(c); return; }
  const arr = GRID[c.id], s = arr[state.week], bw = bestWeek(c.id);
  $('#dWeek').value = state.week; $('#dWeekTxt').textContent = fdy(weekDate(state.week));
  $('#dVois').innerHTML = voisinsHTML(c);
  $('#dTitle').textContent = `${c.nom} : quand planter ?`;
  renderPlan(c, arr, s, bw);
  $('#dSow').innerHTML = moonSVG(moonAge(sowDay(c,state.week).d),16) + ' ' + esc(sowLine(s));
  const bestLbl = state.week===bw ? 'c’est la meilleure semaine de l’année' : `meilleure semaine : celle du ${fd(weekDate(bw))}`;
  const mP20 = state.metric==='mois' ? s.parMoisP20 : s.margeP20;
  const marg = s.best.prix > 0 ? 1 - s.prixRevient/s.best.prix : 0;
  $('#kpis').innerHTML = `
    <div><span class="k">Récolte</span><span class="v">${fd(weekDate(s.h0))}</span><span class="s">${s.dureeJ} jours après la plantation, pendant ${c.recS} semaine${c.recS>1?'s':''}. ${nf0.format(total(s.rdt))} kg en tout, soit ${nf1.format(s.rdt)} kg/m² (${pct(s.rdt/s.rdtPot)} d’une très bonne récolte)</span></div>
    <div><span class="k">Prix minimum de vente</span><span class="v">${nf2.format(s.prixRevient)} €/kg</span><span class="s">en dessous, vous perdez de l’argent (achats, travail et transport). ${marg>=0 ? `Le prix du marché est ${pct(marg)} au-dessus.` : 'Le prix du marché est en dessous.'}</span></div>
    <div><span class="k">Vendre à</span><span class="v">${nf2.format(s.best.prix)} €/kg</span><span class="s">${esc(s.best.m.nom)}${s.best.km?`, à ${nf0.format(s.best.km)} km. Transport ${nf2.format(s.best.tr)} €/kg`:''}</span></div>
    <div><span class="k">Vous gagnez en moyenne</span><span class="v ${s.marge<0?'perte':'gain'}">${eur(total(s.marge))}</span><span class="s">${eurC(total(s.parMois))} par mois. <span class="verdict ${s.rentables>=8?'ok':s.rentables>=6?'mid':'no'}">Rentable ${s.rentables} ans sur 10</span><br>Mauvaise année : ${eurC(total(mP20))}${state.metric==='mois'?' par mois':''}. Cause : ${esc(s.cause)}. 4 années sur 5 font mieux.${s.heures>0?`<br>Une heure de votre travail rapporte ${nf2.format(s.remH)} €.`:''}<br>${bestLbl.charAt(0).toUpperCase()+bestLbl.slice(1)}.</span></div>`;
  // Barres
  const pick = state.metric==='mois' ? (x=>[x.parMois,x.parMoisP20]) : (x=>[x.marge,x.margeP20]);
  const vals = arr.map(x=>pick(x).map(total));
  $('#chartUnit').textContent = (state.metric==='mois'?'€ par mois':'€ par culture') + `, pour ${nf0.format(state.surface)} m²`;
  let mx = Math.max(0, ...vals.flat()), mn = Math.min(0, ...vals.flat()); if (mx===mn) mx = mn+1;
  const st = niceStep(mx-mn); mx = Math.ceil(mx/st)*st; mn = Math.floor(mn/st)*st;
  const H = 170, y = v => H*(mx-v)/(mx-mn), cw = 100/52;
  let b = '';
  for (let v=mn; v<=mx+1e-9; v+=st) b += `<div class="grid${Math.abs(v)<1e-9?' zero':''}" style="top:${y(v)}px"></div><div class="ylab" style="top:${y(v)}px">${nf0.format(v)}</div>`;
  vals.forEach(([v,p20],i)=>{ const top = y(Math.max(v,0)), hh = Math.max(1, Math.abs(y(v)-y(0)));
    b += `<div class="col${i===state.week?' sel':''}${i===bw?' best':''}" data-week="${i}" style="left:${i*cw}%;width:${cw}%"><div class="bar${v<0?' neg':''}" style="top:${top}px;height:${hh}px"></div><div class="p20" style="top:${(y(p20)-1).toFixed(1)}px"></div></div>`; });
  $('#bars').innerHTML = b;
  let xa = ''; for (let w=0; w<52; w++){ const d = weekDate(w), pv = weekDate(w-1); if ((w===0 && d.getDate()<=21) || (w>0 && d.getMonth()!==pv.getMonth())) xa += `<span style="left:${w*cw}%">${MOIS[d.getMonth()]}</span>`; }
  $('#xaxis').innerHTML = xa;
  const rs = []; for (let w=0; w<52; w++){ let r=0; for (let k=0;k<NY;k++) r += clim(w,k).pluieSem; rs.push(r/NY); }
  const rmax = Math.max(...rs);
  const ss = []; for (let w=0; w<52; w++){ let h=0; for (let k=0;k<NY;k++) h += clim(w,k).soleil/30.44; ss.push(h/NY); }
  const smax = Math.max(...ss);
  $('#sun').innerHTML = `<span class="rl">${nf1.format(smax)} h/j</span>` + ss.map((h,w)=>`<div class="rb" data-sun="${w}" style="left:calc(${w*cw}% + 1px);width:calc(${cw}% - 2px);height:${(h/smax*30).toFixed(1)}px"></div>`).join('');
  $('#rain').innerHTML = `<span class="rl">${nf0.format(rmax)} mm</span>` + rs.map((r,w)=>`<div class="rb" data-rain="${w}" style="left:calc(${w*cw}% + 1px);width:calc(${cw}% - 2px);height:${(r/rmax*42).toFixed(1)}px"></div>`).join('');
  // Marchés
  const maxNet = Math.max(...s.mk.map(m=>m.net), .01);
  $('#mktSub').textContent = `récolte du ${fd(weekDate(s.h0))} au ${fd(weekDate(s.h1+1))}`;
  const dn = DERNIER[c.id];
  $('#mktDaaf').textContent = dn ? `Prix relevé par la DAAF le ${fd(dn.d)} : ${nf2.format(dn.prix)} €/kg en moyenne en Guyane${dn.min && dn.max ? `, de ${nf2.format(dn.min)} à ${nf2.format(dn.max)} €${dn.obs ? `, le plus souvent ${nf2.format(dn.obs)} €` : ''}` : ''}. Chaque marché est plus ou moins cher selon les relevés de la DAAF.` : 'Pas encore de prix relevé par la DAAF pour ce légume. Les prix sont estimés.';
  $('#mkt').innerHTML = `<thead><tr><th>Marché</th><th class="r">Distance</th><th class="r">Prix attendu</th><th class="r">Transport</th><th class="r">Net €/kg</th><th style="width:20%"></th><th class="r">Relevé DAAF</th></tr></thead><tbody>` +
    s.mk.slice().sort((a,b)=>b.net-a.net).map(m=>{ const cal = CAL[c.id] && CAL[c.id][m.m.id];
      return `<tr class="${m===s.best?'best':''}"><td>${esc(m.m.nom)}${m===s.best?'<span class="badge">meilleur</span>':''}</td>
      <td class="r num">${m.m.local ? 'sur place' : (m.km==null ? 'fret' : nf0.format(m.km)+' km')}</td>
      <td class="r num">${nf2.format(m.prix)}</td><td class="r num${m.tr>0?' perte':''}">${m.tr>0?'−'+nf2.format(m.tr):'0'}</td><td class="r num ${m.net<0?'perte':'gain'}">${nf2.format(m.net)}</td>
      <td><div class="netbar" style="width:${Math.max(0,m.net)/maxNet*100}%"></div></td>
      <td class="r small" style="white-space:nowrap">${cal ? nf2.format(cal.last.prix)+' €<br><span class="muted">'+fd(cal.last.date)+'</span>' : '<span class="muted">aucun</span>'}</td></tr>`; }).join('') + '</tbody>';
  const anyReal = s.mk.some(m=>m.src!=='estim'), F = FUEL[state.fuel];
  $('#mktNote').textContent = (LOC.mode==='fret'
      ? `Pas de route vers la côte : fret compté ${nf2.format(FRET_KG)} €/kg, plus ${nf0.format(state.place)} € de frais de place par marché. `
      : `Transport : ${s.trips} allers-retours pendant la récolte, ${nf1.format(state.conso)} L/100 km, ${state.fuel==='gazole'?'gazole':'sans plomb'} prévu à ${nf2.format(s.fuelP)} €/L à la récolte (${nf2.format(F.last.v)} €/L en ${moisCle(F.last.k)}), usure ${nf2.format(state.usure)} €/km, ${nf0.format(state.place)} € de place par marché. `) +
    (anyReal ? 'Prix des marchés tirés des mercuriales DAAF.' : 'Sans mercuriales, les marchés côtiers ont le même prix estimé : le transport les départage.');
  // Facteurs
  const f = [];
  f.push(`<li><span>Récolte en bonnes conditions${s.abri?' (abri +30 %)':''}</span><span class="mono">${nf1.format(s.rdtPot)} kg/m²</span></li>`);
  const lossLine = (lbl, v) => { if (v > .005) f.push(`<li><span>${lbl}</span><span class="neg">−${pct(v)}</span></li>`); };
  lossLine('Trop de pluie (pourriture, maladies, fruits abîmés)', s.L.pluie);
  lossLine('Air trop humide (champignons)', s.L.hum);
  lossLine('Manque d’eau sans arrosage', s.L.sec);
  lossLine('Trop chaud ou pas assez chaud', s.L.chaleur);
  lossLine(`Manque de soleil (besoin : ${nf0.format(c.sol)} h par mois)`, s.L.soleil);
  lossLine(`Animaux et ravageurs (${esc(c.nuis)})`, s.L.anim);
  f.push(`<li><span>Votre terre : ${100-state.basse} % de ${esc(SOLS[SOILFX.haut].court)}, ${state.basse} % d’${esc(SOLS[SOILFX.bas].court)}</span><span class="${SOILFX.rdt>=1?'pos':'neg'}">${SOILFX.rdt>=1?'+':'−'}${pct(Math.abs(SOILFX.rdt-1))}</span></li>`);
  if (s.rot.note) f.push(`<li><span>Rotation : ${esc(s.rot.note)}</span><span class="${s.rot.f>=1?'pos':'neg'}">${s.rot.f>=1?'+':'−'}${pct(Math.abs(s.rot.f-1))}</span></li>`);
  else if (state.parcelle) f.push(`<li><span>Rotation : rien de la même famille (${esc(FAM[c.fam]||c.fam)}) ni avec les mêmes ennemis sur cette parcelle ces derniers mois</span><span class="pos">bien</span></li>`);
  if (s.perso && s.perso.n) f.push(`<li><span>${s.perso.n>1?'Vos '+s.perso.n+' récoltes notées':'Votre récolte notée'} : rendement ajusté à votre ferme</span><span class="${s.perso.f>=1?'pos':'neg'}">${s.perso.f>=1?'+':'−'}${pct(Math.abs(s.perso.f-1))}</span></li>`);
  if (s.ensoA > .1) f.push(`<li><span>Saison annoncée (${esc(ENSO.prevision.libelle)}) : le calcul s’appuie surtout sur les années qui lui ressemblent (${esc(s.ensoTop)})</span><span class="muted">${pct(s.ensoA)}</span></li>`);
  if (s.noAbri) f.push(`<li><span>Ce légume pousse mal sous abri : calcul fait en plein champ arrosé</span><span class="muted"></span></li>`);
  const lag = s.dureeJ - Math.ceil(eff(c,'cycle')/7)*7; if (lag >= 4) f.push(`<li><span>Pousse plus lente (ciel couvert, température)</span><span class="neg">+${lag} j</span></li>`);
  const sp = s.si - 1; f.push(`<li><span>Prix au moment de la récolte, comparé au reste de l’année</span><span class="${sp>=0?'pos':'neg'}">${sp>=0?'+':'−'}${pct(Math.abs(sp))}</span></li>`);
  if (c.paques){ let ex = 0, top = 1, k = null; for (let q=s.h0;q<=s.h1;q++){ const v = fete(midWeek(q), c); ex += v - 1; if (v > top){ top = v; k = feteDe(midWeek(q)); } }
    if (top > 1){ const ans = FETE[c.id] && FETE[c.id][k+'Ans'];
      f.push(`<li><span>Récolte avant ${k==='pq'?'Pâques':'la Pentecôte'} : bouillon d’awara, prix ${pct(top-1)} plus haut ces deux semaines${ans ? ` (relevé DAAF ${ans.join(' et ')})` : ' (estimation)'}. Sur toute la récolte</span><span class="pos">+${pct(ex/c.recS)}</span></li>`); } }
  f.push(`<li><span>Ventes (${nf0.format(state.vendu)} % de la récolte vendue à ${nf2.format(s.best.prix)} €/kg, plus cher quand tout le monde récolte peu)</span><span class="pos">${eur(total(s.recette))}</span></li>`);
  if (s.tr > 0) f.push(`<li><span>Transport vers ${esc(s.best.m.nom)} (${s.best.km!=null?nf0.format(s.best.km)+' km, ':''}${s.trips} allers-retours)</span><span class="neg">−${eur(total(s.tr))}</span></li>`);
  f.push(`<li><span>Achats : semences, engrais, traitements${s.plF>1.005?` (plants ${sgn((s.plF-1)*100)} % plus chers d’ici la plantation)`:''}${s.coutEau>.005?', gazole de la pompe '+nf2.format(s.coutEau)+' €/m²':''}${s.coutAbri>0?', abri '+nf2.format(s.coutAbri)+' €/m²':''}</span><span class="neg">−${eur(total(s.cout))}</span></li>`);
  if (s.heures > 0) f.push(`<li><span>Votre travail : ${nf0.format(s.heures)} heures (${nf0.format(eff(c,'h')*state.surface/100)} au champ, ${nf0.format(s.best.hV)} pour vendre)${s.taux ? ' à '+nf2.format(s.taux)+' € de l’heure' : ', non compté'}</span><span class="neg">${s.mo>0 ? '−'+eur(total(s.mo)) : '0 €'}</span></li>`);
  f.push(`<li><span><b>Ce qui vous reste en moyenne</b>, entre ${eur(total(s.minMarge))} et ${eur(total(s.maxMarge))} selon la météo et le marché</span><span class="${s.marge>=0?'pos':'neg'}"><b>${eur(total(s.marge))}</b></span></li>`);
  $('#factors').innerHTML = f.join('');
  // Lune
  let mr = ''; const d0 = weekDate(state.week); d0.setDate(d0.getDate()-3);
  for (let i=0;i<14;i++){ const d = new Date(d0); d.setDate(d.getDate()+i); const a = moonAge(d), fav = moonFav(c,d);
    mr += `<div class="mday${fav?' fav':''}" title="${phaseNom(a)}"><span>${['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'][d.getDay()]}</span><span class="d">${d.getDate()}/${d.getMonth()+1}</span>${moonSVG(a,20)}<span>${fav?'favorable':'&nbsp;'}</span></div>`; }
  $('#moonrow').innerHTML = mr;
  $('#moonSub').textContent = (c.lune==='bas' ? 'les racines se plantent en lune décroissante' : 'les feuilles et les fruits se plantent en lune croissante') + ', phases de ' + weekDate(state.week).getFullYear();
  // Ajustements
  const o = state.overrides[c.id] || {};
  $('#aRdt').value = o.rdt ?? ''; $('#aRdt').placeholder = nf1.format(c.rdt);
  $('#aPrix').value = o.prix ?? ''; $('#aPrix').placeholder = nf1.format(baseReel(c));
  $('#aCout').value = o.cout ?? ''; $('#aCout').placeholder = nf1.format(c.cout);
  $('#aH').value = o.h ?? ''; $('#aH').placeholder = c.h;
  $('#aCycle').value = o.cycle ?? ''; $('#aCycle').placeholder = c.cycle;
  $('#aAnim').value = o.anim != null ? Math.round(o.anim*100) : ''; $('#aAnim').placeholder = Math.round(c.anim*100);
}

/* ---------- Climat ---------- */
function renderClimate(){
  const z = zone(), s = series(z.id);
  const stn = z.st.map(id=>STN[id]).join(' et ');
  const annR = s.mp.reduce((a,b)=>a+b,0), annN = s.np.reduce((a,b)=>a+b,0);
  const tR = s.mt.reduce((a,b)=>a+b,0)/12, tN = s.nt ? s.nt.reduce((a,b)=>a+b,0)/12 : null;
  const wet = [3,4].reduce((a,m)=>a+s.mp[m],0), wetN = [3,4].reduce((a,m)=>a+s.np[m],0);
  const solR = s.ms.reduce((a,b)=>a+b,0), solN = s.ns.reduce((a,b)=>a+b,0), solMin = s.ms.indexOf(Math.min(...s.ms));
  $('#cTitle').textContent = 'Climat récent : ' + z.nom;
  let d0 = 0; for (let i=1;i<12;i++) if (s.mp[i] < s.mp[d0]) d0 = i;
  let a = d0, b = d0; while (s.mp[(a+11)%12] < 170 && (a+11)%12 !== d0) a = (a+11)%12; while (s.mp[(b+1)%12] < 170 && (b+1)%12 !== a) b = (b+1)%12;
  const SEC = new Set(); for (let i=a; ; i=(i+1)%12){ SEC.add(i); if (i===b) break; }
  $('#cSrc').textContent = `Relevés de ${s.label} (11 ans), station${z.st.length>1?'s':''} ${stn}${z.st.length>1?' (moyenne)':''}, comparés à la normale 1991-2020. En Guyane, il y a deux saisons. Dans votre zone, la saison sèche va ${/^[aeiou]/.test(MOISL[a]) ? 'd’' : 'de '}${MOISL[a]} à ${MOISL[b]}, et la saison des pluies le reste de l’année, souvent avec une courte accalmie en février ou mars (le petit été de mars).`;
  $('#climSum').innerHTML = `
    <div><span class="k">Pluie par an, 11 dernières années</span><span class="v">${nf0.format(annR)} mm</span><span class="s">${sgn((annR/annN-1)*100)} % par rapport à 1991-2020. De ${nf0.format(Math.min(...s.ann))} à ${nf0.format(Math.max(...s.ann))} mm selon l’année</span></div>
    <div><span class="k">Avril + mai</span><span class="v">${nf0.format(wet)} mm</span><span class="s">${sgn((wet/wetN-1)*100)} % : le cœur de la saison des pluies ${wet>wetN*1.05?'est plus arrosé qu’avant':'reste proche de la normale'}</span></div>
    <div><span class="k">Température moyenne</span><span class="v">${nf1.format(tR)} °C</span><span class="s">${tN!=null ? (tR>=tN?'+':'−')+nf1.format(Math.abs(tR-tN))+' °C par rapport à 1991-2020' : 'pas de normale publiée pour comparer'}${s.hot?'. Année la plus chaude : '+s.hot.y:''}</span></div>
    <div><span class="k">Soleil par an</span><span class="v">${nf0.format(solR)} h</span><span class="s">${sgn((solR/solN-1)*100)} % par rapport à 1991-2020. Le moins de soleil : ${MOIS[solMin]} (${nf0.format(s.ms[solMin])} h), mesuré à Cayenne-Rochambeau</span></div>`;
  let ex = 0; for (let i=1;i<12;i++) if (Math.abs(s.mp[i]/s.np[i]-1) > Math.abs(s.mp[ex]/s.np[ex]-1)) ex = i;
  const dEx = (s.mp[ex]/s.np[ex]-1)*100;
  $('#climNote').textContent = `L’appli calcule avec les 11 dernières années, pas avec 1991-2020, parce que le climat a changé. La moyenne 1991-2020 est la référence officielle de Météo-France : elle sert seulement à voir ce qui a changé. Par exemple, ${sgn(dEx)} % en ${MOISL[ex]} veut dire qu’il pleut ${nf0.format(Math.abs(dEx))} % ${dEx>=0?'de plus':'de moins'} en ${MOISL[ex]} ces dernières années qu’entre 1991 et 2020. La dernière colonne donne la pluie prévue pour les prochains mois selon la saison annoncée.`;
  const mx = Math.max(...s.maxp);
  $('#climTable').innerHTML = `<thead><tr><th>Mois</th><th class="r">Pluie (mm)</th><th style="width:26%"></th><th class="r">Écart avec 1991-2020</th><th class="r">Année sèche à humide</th><th class="r">T° moyenne</th><th class="r">T° max</th><th class="r">Soleil</th><th class="r">Humidité</th><th class="r">Prévu cette année</th></tr></thead><tbody>` +
    s.mp.map((p,i)=>{ const dv = (p/s.np[i]-1)*100, ex = expectedMonth(((i - START.getMonth()) % 12 + 12) % 12);
      return `<tr class="${SEC.has(i)?'dry':''}"><td>${MOIS[i]}</td><td class="r num">${nf0.format(p)}</td>
      <td><div class="cbwrap"><div class="rng" style="left:${(s.minp[i]/mx*100).toFixed(1)}%;width:${((s.maxp[i]-s.minp[i])/mx*100).toFixed(1)}%"></div><div class="cb" style="width:${(p/mx*100).toFixed(1)}%;background:var(--rain)"></div><div class="cn" style="left:calc(${(s.np[i]/mx*100).toFixed(1)}% - 1px)"></div></div></td>
      <td class="r num ${dv>10?'delta-up':(dv<-10?'delta-hot':'')}">${sgn(dv)} %</td><td class="r num">${nf0.format(s.minp[i])} à ${nf0.format(s.maxp[i])}</td>
      <td class="r num">${nf1.format(s.mt[i])}</td><td class="r num">${nf1.format(s.mx[i])}</td><td class="r num">${nf0.format(s.ms[i])} h${(()=>{ const d = (s.ms[i]/s.ns[i]-1)*100; return Math.abs(d)>10 ? ` <span class="small ${d>0?'delta-up':'delta-hot'}">(${sgn(d)} %)</span>` : ''; })()}</td><td class="r num">${nf0.format(72+.6*joursPluie(p))} %</td><td class="r num">${ex.alpha>.15 ? `${nf0.format(ex.v)} <span class="small ${ex.v<p*.9?'delta-hot':(ex.v>p*1.1?'delta-up':'muted')}">(${sgn((ex.v/p-1)*100)} %)</span>` : '<span class="muted">comme d’habitude</span>'}</td></tr>`; }).join('') + '</tbody>';
}

/* ---------- Hypothèses ---------- */
function renderHyp(){
  const mx = k => Math.max(...CULTURES.map(c=>eff(c,k)));
  const M = {cycle:mx('cycle'), rdt:mx('rdt'), prix:Math.max(...CULTURES.map(baseEstim)), h:mx('h')};
  const bar = (k, v) => `<span class="hbar" aria-hidden="true"><i style="width:${Math.max(5, v/M[k]*100).toFixed(0)}%"></i></span>`;
  const pluie = c => c.pluieMax >= 400 ? ['ok','Supporte bien'] : c.pluieMax >= 250 ? ['mid','Moyen'] : ['no','Craint la pluie'];
  const anim = v => v <= .08 ? 'faible' : v <= .12 ? 'mid' : 'no';
  let rows = '';
  for (const [k,v] of Object.entries(CATS)){ if (k==='verger') continue;
    rows += `<tr class="grp-row"><th colspan="13" scope="colgroup"><span class="grp-lbl"><span class="cat-dot" style="background:${CAT_COL[k]}"></span>${esc(v.nom)}</span></th></tr>`;
    rows += CULTURES.filter(c=>c.cat===k).map(c=>{ const mine = !!state.overrides[c.id], [pc, pl] = pluie(c), an = eff(c,'anim');
      return `<tr class="${mine?'mine':''}"><th scope="row"><span class="cat-bar" style="background:${CAT_COL[k]}"></span>${esc(c.nom)}${mine?' <span class="badge">vos valeurs</span>':''}<small>${esc(FAM[c.fam]||'')}</small></th>
        <td class="r num">${eff(c,'cycle')} j${bar('cycle', eff(c,'cycle'))}</td>
        <td class="r num">${c.recS} sem.</td>
        <td class="r num">${DENS[c.id] ? `${nfD(DENS[c.id].n)} /m²<span class="hbar-t small muted">${DENS[c.id].r} × ${DENS[c.id].p} cm</span>` : ''}</td>
        <td class="r num">${nf1.format(eff(c,'rdt'))} kg/m²${bar('rdt', eff(c,'rdt'))}</td>
        <td class="r num">${nf2.format(baseEstim(c))} €/kg${bar('prix', baseEstim(c))}${DERNIER[c.id] ? `<span class="hbar-t small muted">relevé DAAF ${nf2.format(DERNIER[c.id].prix)} € le ${fd(DERNIER[c.id].d)}</span>` : '<span class="hbar-t small muted">estimation</span>'}</td>
        <td class="r num">${!c.paques ? '' : hausseFete(c,'pq') > 1.04 ? '+' + pct(hausseFete(c,'pq')-1) + (FETE[c.id] && FETE[c.id].pqAns ? '' : '<span class="hbar-t small muted">estimation</span>') : '<span class="small muted">pas de hausse</span>'}</td>
        <td class="r num">${nf1.format(eff(c,'cout'))} €/m²<span class="hbar-t small muted">dont plants ${nf1.format(eff(c,'pl'))} €</span></td>
        <td class="r num">${nf0.format(eff(c,'h'))} h${bar('h', eff(c,'h'))}</td>
        <td class="r"><span class="verdict ${anim(an)}">${nf0.format(an*100)} %</span></td>
        <td><span class="verdict ${pc}">${pl}</span></td>
        <td><span class="verdict faible">${c.sol>=170?'Plein soleil':c.sol>=140?'Bon soleil':c.sol>=115?'Soleil moyen':'Supporte l’ombre'}</span></td>
        <td class="wrap">${esc(c.nuis)}</td></tr>`; }).join('');
  }
  $('#hypTable').innerHTML = `<thead><tr><th scope="col">Légume</th><th class="r">De la plantation à la récolte</th><th class="r">Récolte pendant</th><th class="r">Plants</th><th class="r">Rendement</th><th class="r">Prix moyen sur l’année à Cayenne</th><th class="r">Avant Pâques</th><th class="r">Achats</th><th class="r">Travail pour 100 m²</th><th class="r">Pertes animaux</th><th>Pluie</th><th>Soleil</th><th>Principaux nuisibles</th></tr></thead><tbody>${rows}</tbody>`;
  const pi = plantsIdx(new Date());
  $('#hypNote').textContent = `Plants : écartements des fiches FREDON Guyane (tomate, concombre, chou, aubergine, piment), du référentiel CGER Guyane (laitue, poivron), de la DAG Polynésie (melon, pastèque) et repères agronomiques courants pour les autres. Le rendement indiqué est celui de bonnes conditions à cette densité, avant les pertes calculées par l’appli. Semences et plants : indice IPAMPA ${nf1.format(PLANTS_IDX[2024])} en 2024 (base 100 en 2020), tendance ${sgn(pi.pct*100)} % par an, appliquée à la date de plantation. Engrais non indexés. Heure de travail : ${nf2.format(state.taux)} € (SMIC brut) si vous comptez votre temps.`;
}

/* ---------- Saison annoncée ---------- */
function renderEnso(){
  const pv = ENSO && ENSO.prevision, box = $('#enso'); if (!pv){ box.hidden = true; return; } box.hidden = false;
  let e = 0, m = 0; const s = series(state.zone); for (let i=0;i<6;i++){ const x = expectedMonth(i); e += x.v; m += s.mp[x.d.getMonth()]; }
  const d0 = new Date(START.getFullYear(), START.getMonth(), 15), d5 = new Date(START.getFullYear(), START.getMonth()+5, 15);
  const sec = pv.etat==='nino', hum = pv.etat==='nina';
  box.innerHTML = `<b>Saison à venir : ${esc(pv.libelle)}</b> <span class="small muted">(prévision NOAA, ${esc(moisCle(pv.emission))})</span><br>${sec ? 'Attendez-vous à une saison sèche longue et chaude.' : hum ? 'Attendez-vous à une saison plus pluvieuse que d’habitude.' : 'Pas d’épisode marqué annoncé.'} De ${MOIS[d0.getMonth()]} à ${MOIS[d5.getMonth()]}, l’appli prévoit ${nf0.format(e)} mm de pluie dans votre zone, contre ${nf0.format(m)} mm d’habitude (${sgn((e/m-1)*100)} %). Tous les conseils en tiennent compte.`;
}

/* ---------- Carnet ---------- */
function renderCarnet(){
  const P = state.parcelles, L = state.plantations;
  $('#plParc').innerHTML = P.length ? P.map(q=>`<option value="${q.id}">${esc(q.nom)}</option>`).join('') : '<option value="">Ajoutez d’abord une parcelle</option>';
  if (state.parcelle && P.some(q=>q.id===state.parcelle)) $('#plParc').value = state.parcelle;
  $('#parcList').innerHTML = P.length ? P.map(q=>{ const last = L.filter(x=>x.parcelle===q.id).sort((a,b)=>b.date.localeCompare(a.date))[0];
    return `<li><div><b>${esc(q.nom)}</b>, ${nf0.format(q.surface)} m², ${q.basse} % en terre basse${q.id===state.parcelle?' <span class="badge">utilisée</span>':''}</div>
      <div class="small muted">Terre : ${esc(SOLS[SOILFX.haut].court)} en haut, ${esc(SOLS[SOILFX.bas].court)} en bas.${last ? ` Dernière culture : ${esc(CROP[last.culture].nom)}, le ${fd(new Date(last.date+'T12:00:00'))}.` : ''}</div>
      <div class="row-btns">${q.id===state.parcelle ? '' : `<button type="button" class="linkbtn" data-act="usep" data-id="${q.id}">Utiliser pour les calculs</button>`}<button type="button" class="linkbtn danger" data-act="delp" data-id="${q.id}">Supprimer</button></div></li>`; }).join('')
    : '<li class="small muted">Aucune parcelle pour l’instant. Ajoutez-en une : l’appli tiendra compte de ses sols et de ce qui y a poussé.</li>';
  const today = new Date();
  $('#plList').innerHTML = L.length ? L.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>{ const c = CROP[x.culture], q = P.find(r=>r.id===x.parcelle), d = new Date(x.date+'T12:00:00');
      const pr = x.predRdt ? x.predRdt*(PERSO_F[x.culture] ? PERSO_F[x.culture].f : 1)*x.surface : null, rd = x.recolteDate ? new Date(x.recolteDate+'T12:00:00') : null;
      const vs = x.ventes || [], vKg = vs.reduce((a,v)=>a+v.kg,0), vEur = vs.reduce((a,v)=>a+v.kg*v.prix,0);
      const statut = c && c.perenne && rd ? (rd <= today ? `<b>en production</b> depuis ${MOISL[rd.getMonth()]} ${rd.getFullYear()}` : `première récolte vers ${MOISL[rd.getMonth()]} ${rd.getFullYear()}`)
        : x.recolteKg ? `récolté ${nf0.format(x.recolteKg)} kg${pr?` (${sgn((x.recolteKg/(x.predRdt*x.surface)-1)*100)} % par rapport à la prévision)`:''}` : (rd ? (rd <= today ? `<b>récolte en cours ou à venir</b> depuis le ${fd(rd)}` : `récolte prévue vers le ${fd(rd)}`) : '');
      return `<li style="border-left:4px solid ${c ? CAT_COL[c.cat] : 'var(--line)'}"><div><b>${esc(c ? c.nom : x.culture)}</b> sur ${q ? '« '+esc(q.nom)+' »' : 'une parcelle supprimée'}, mis en terre le ${fdy(d)}, ${nf0.format(x.surface)} m²</div>
        <div class="small muted">${statut ? statut.charAt(0).toUpperCase()+statut.slice(1)+'.' : ''}${pr && !x.recolteKg ? ` Environ ${nf0.format(pr)} kg attendus.` : ''}${vKg ? ` Vendu ${nf0.format(vKg)} kg pour <span class="gain">${eur(vEur)}</span>.` : ''}</div>
        <details class="act"><summary>Noter la récolte</summary><div class="locrow"><input type="number" min="0" step="1" placeholder="kg récoltés au total" data-in="kg" aria-label="Kilos récoltés au total"><button type="button" class="btn ghost" data-act="rec" data-id="${x.id}">Enregistrer</button></div></details>
        <details class="act"><summary>Noter une vente</summary><div class="locrow"><input type="number" min="0" step="0.1" placeholder="kg" data-in="vkg" aria-label="Kilos vendus"><input type="number" min="0" step="0.01" placeholder="€ le kg" data-in="vprix" aria-label="Prix au kilo"><select data-in="vmar" aria-label="Marché">${MARCHES.map(m=>`<option value="${m.id}">${esc(m.nom)}</option>`).join('')}</select><button type="button" class="btn ghost" data-act="vente" data-id="${x.id}">Enregistrer</button></div></details>
        <button type="button" class="linkbtn danger" data-act="delpl" data-id="${x.id}">Supprimer</button></li>`; }).join('')
    : '<li class="small muted">Aucune plantation notée. Quand vous plantez, notez-le ici : l’appli vous rappellera la récolte et apprendra de vos résultats.</li>';
  const res = CULTURES.map(c=>({c, p:PERSO_F[c.id]})).filter(x=>x.p && x.p.n);
  $('#carnetRes').innerHTML = res.length ? res.map(x=>`<li>${esc(x.c.nom)} : vos récoltes font ${sgn((x.p.brut-1)*100)} % par rapport au modèle (${x.p.n} culture${x.p.n>1?'s':''}). L’appli applique ${sgn((x.p.f-1)*100)} % pour votre ferme, et s’en rapprochera à chaque nouvelle récolte notée.</li>`).join('')
    : '<li class="muted">Rien pour l’instant. Dès que vous notez une récolte, l’appli compare avec sa prévision et s’ajuste à votre ferme.</li>';
}

/* ---------- Données ---------- */
function renderStatus(){
  const n = (OFFICIEL.releves||[]).length, pill = $('#pillPrix'), sc = series(state.zone);
  const ds = n ? OFFICIEL.releves.map(r=>r.date).sort() : [];
  if (n){ pill.classList.add('ok'); $('#pillPrixTxt').textContent = `Prix des marchés relevés jusqu'au ${fd(new Date(ds[ds.length-1]+'T12:00:00'))}`; }
  else { pill.classList.remove('ok'); $('#pillPrixTxt').textContent = 'Prix estimés, en attendant les relevés'; }
  $('#pillClim').textContent = 'Climat : relevés jusqu’à ' + moisAbs(sc.E);
  $('#dataStatus').textContent = `Pluie, température et soleil mesurés de ${sc.label}. Prix : ${n ? n+' prix relevés par la DAAF sur les marchés' : 'pas encore de relevé de la DAAF, ce sont des estimations'}.`;
  let nm = 0; for (const id in CLIMAT.stations) nm += Object.keys(stationMonths(id)).length;
  const nc = Object.keys(CARBU.mois).length, lastC = Object.keys(CARBU.mois).sort().pop();
  $('#archive').innerHTML = `<li>Climat : ${nf0.format(nm)} mois-stations archivés, dernier mois complet : ${moisAbs(sc.E)}${CLIMAT.maj?' (mise à jour du '+fdy(new Date(CLIMAT.maj+'T12:00:00'))+')':''}.</li>` +
    `<li>Mercuriales : ${n ? `${nf0.format(n)} relevés du ${fdy(new Date(ds[0]+'T12:00:00'))} au ${fdy(new Date(ds[ds.length-1]+'T12:00:00'))}` : 'aucune pour l’instant. Elles seront ajoutées dès que le site de la DAAF répondra'}${OFFICIEL.maj?' (mise à jour du '+fdy(new Date(OFFICIEL.maj+'T12:00:00'))+')':''}.</li>` +
    `<li>Carburant : ${nc} mois de prix préfectoraux archivés, dernier : ${moisCle(lastC)}.</li>`;
  renderFuel(); renderFoot();
}
function renderFoot(){ // pied de page : dates des dernières données et prochaine mise à jour des prix
  const ds = (OFFICIEL.releves||[]).map(r=>r.date).sort(), sc = series(state.zone), lastC = Object.keys(CARBU.mois).sort().pop();
  const majs = [OFFICIEL.maj, CLIMAT.maj, CARBU.maj, ENSO.maj].filter(Boolean).sort(), maj = majs.length ? new Date(majs[majs.length-1]+'T12:00:00') : null;
  const t = new Date(), mardi = new Date(t); do { mardi.setDate(mardi.getDate()+1); } while (mardi.getDay() !== 2);
  const item = (k, v) => v ? `<span class="fm"><span class="fm-k">${k}</span><span class="fm-v">${esc(v)}</span></span>` : '';
  $('#footMaj').innerHTML = item('Prix des marchés', ds.length ? fdy(new Date(ds[ds.length-1]+'T12:00:00')) : 'estimés')
    + item('Météo', moisAbs(sc.E)) + item('Carburant', lastC ? moisCle(lastC) : '') + item('Saison annoncée', ENSO && ENSO.prevision ? moisCle(ENSO.prevision.emission) : '');
  $('#footUp').textContent = `Édition ${t.getFullYear()}.${maj ? ' Mise à jour le ' + fdy(maj) + '.' : ''} ` + pt(`Prochains prix le mardi ${fd(mardi)}`);
  $('#footCopy').textContent = `© ${t.getFullYear()} SmartGarden Guyane`;
}

function renderFuel(){
  const box = (type, lbl) => { const F = FUEL[type], d6 = new Date(); d6.setMonth(d6.getMonth()+6);
    const ch = F.last.v/F.first.v - 1;
    return `<div><span class="k">${lbl}</span><span class="v">${nf2.format(F.last.v)} €/L</span><span class="s">En ${moisCle(F.last.k)}, ${ch>=0?'+':'−'}${pct(Math.abs(ch))} depuis ${moisCle(F.first.k)}.<br>Il ${F.slope>=0?'monte':'baisse'} d’environ ${nf0.format(Math.abs(F.slope*100))} centimes par an. Prévu dans 6 mois : ${nf2.format(fuelAt(type, d6))} €/L</span></div>`; };
  const ys = [...new Set(Object.keys(CARBU.mois).map(k=>k.slice(0,4)))].sort();
  const ym = (y, type) => { const a = Object.entries(CARBU.mois).filter(([k])=>k.startsWith(y)).map(([,v])=>+v[type]).filter(v=>v>0); return a.length ? nf2.format(a.reduce((p,q)=>p+q,0)/a.length) : ''; };
  $('#fuelBox').innerHTML = `<div class="fuelgrid">${box('essence','Sans plomb')}${box('gazole','Gazole')}</div>
    <div class="scroll-x"><table class="small" style="margin-top:10px"><thead><tr><th>Année</th><th class="r">Sans plomb (moy.)</th><th class="r">Gazole (moy.)</th></tr></thead><tbody>${ys.map(y=>`<tr><td>${y}</td><td class="r num">${ym(y,'essence')}</td><td class="r num">${ym(y,'gazole')}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Prix maximums fixés chaque mois par la préfecture. L’appli prolonge la tendance jusqu’à la date de récolte.</p>`;
}

/* ---------- Infobulles et clics ---------- */
const tip = $('#tip');
function showTip(html, x, y){ tip.innerHTML = html; tip.hidden = false; const r = tip.getBoundingClientRect(); let L = x+14, T = y - r.height - 14; if (L + r.width > innerWidth-8) L = x - r.width - 14; if (T < 8) T = y + 18; tip.style.left = Math.max(8,L)+'px'; tip.style.top = Math.max(8,T)+'px'; }
function hideTip(){ tip.hidden = true; }
function cellTip(cid, w){ const s = GRID[cid][w]; return `<b>${esc(s.c.nom)}</b> planté la semaine du ${fd(weekDate(w))}<br>Récolte du ${fd(weekDate(s.h0))} au ${fd(weekDate(s.h1+1))}<br>Gain moyen : <b>${eur(total(s.marge))}</b> (${eur(total(s.parMois))} par mois)<br>Rentable ${s.rentables} ans sur 10. Mauvaise année : ${eur(total(s.margeP20))}<br>Vendre à ${esc(s.best.m.nom)}, ${nf2.format(s.best.prix)} €/kg`; }
function openAcc(id){ const d = document.getElementById(id); if (d) d.open = true; }
const goDetail = () => { openAcc('accDetail'); $('#detail').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'}); };
$('#heat').addEventListener('pointermove', e=>{ const el = e.target.closest('.c'); if (!el){ hideTip(); return; } showTip(cellTip(el.dataset.crop, +el.dataset.week), e.clientX, e.clientY); });
$('#heat').addEventListener('pointerleave', hideTip);
$('#heat').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = el.dataset.week!=null ? +el.dataset.week : bestWeek(state.crop); hideTip(); renderDetail(); markHeatSel(); save(); goDetail(); });
$('#paBeds').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; state.planches = +b.dataset.v; renderPlanAnnee(); save(); });
$('#paMode').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; state.planMode = b.dataset.v; renderPlanAnnee(); save(); });
['#paGantt','#paSteps','#paSteps2','#paTop'].forEach(sel=> $(sel).addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = +el.dataset.week; renderDetail(); markHeatSel(); save(); goDetail(); }));
$('#recoList2').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = 0; renderDetail(); markHeatSel(); save(); goDetail(); });
$('#recoList').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = 0; renderDetail(); markHeatSel(); save(); goDetail(); });
$('#avoidList').addEventListener('click', e=>{ const el = e.target.closest('[data-crop]'); if (!el) return; state.crop = el.dataset.crop; state.week = 0; renderDetail(); markHeatSel(); save(); goDetail(); });
$('#bars').addEventListener('pointermove', e=>{ const el = e.target.closest('.col'); if (!el || !GRID[state.crop]){ hideTip(); return; } showTip(cellTip(state.crop, +el.dataset.week), e.clientX, e.clientY); });
$('#bars').addEventListener('pointerleave', hideTip);
$('#bars').addEventListener('click', e=>{ const el = e.target.closest('.col'); if (!el) return; state.week = +el.dataset.week; renderDetail(); markHeatSel(); });
$('#rain').addEventListener('pointermove', e=>{ const el = e.target.closest('.rb'); if (!el){ hideTip(); return; } const w = +el.dataset.rain; let p=0, t=0, so=0, lo=1e9, hi=0; for (let k=0;k<NY;k++){ const cl = clim(w,k); p += cl.pluieSem; t += cl.tmoy; so += cl.soleil; lo = Math.min(lo, cl.pluieSem); hi = Math.max(hi, cl.pluieSem); }
  showTip(`Semaine du ${fd(weekDate(w))}<br>Pluie moyenne sur 11 ans : <b>${nf0.format(p/NY)} mm</b><br>selon l’année : ${nf0.format(lo)} à ${nf0.format(hi)} mm<br>Température moyenne ${nf1.format(t/NY)} °C<br>Soleil : environ ${nf1.format(so/NY/30.44)} h par jour`, e.clientX, e.clientY); });
$('#rain').addEventListener('pointerleave', hideTip);
$('#sun').addEventListener('pointermove', e=>{ const el = e.target.closest('.rb'); if (!el){ hideTip(); return; } const w = +el.dataset.sun; let so=0, lo=1e9, hi=0;
  for (let k=0;k<NY;k++){ const h = clim(w,k).soleil/30.44; so += h; lo = Math.min(lo, h); hi = Math.max(hi, h); }
  showTip(`Semaine du ${fd(weekDate(w))}<br>Soleil moyen sur 11 ans : <b>${nf1.format(so/NY)} h par jour</b><br>selon l’année : ${nf1.format(lo)} à ${nf1.format(hi)} h`, e.clientX, e.clientY); });
$('#sun').addEventListener('pointerleave', hideTip);
document.addEventListener('pointermove', e=>{ if (!tip.hidden && !e.target.closest('#heat, #bars, #rain, #sun')) hideTip(); }, {passive:true});
document.addEventListener('pointerdown', e=>{ if (!e.target.closest('#heat, #bars, #rain, #sun')) hideTip(); }, {passive:true});
window.addEventListener('scroll', hideTip, {passive:true});

/* ---------- Mise à jour ---------- */
function update(){ computeFuel(); resolveLoc(); syncControls(); buildCal(); computeAll(); renderStatus(); renderNow(); renderVendre(); renderPlanAnnee(); renderHeat(); renderDetail(); renderVerger(); renderClimate(); renderHyp(); renderEnso(); renderCarnet(); save(); }
/* ---------- Guide de départ ---------- */
const OB = {step:1, lieu:null, conduite:'sec', surface:1000, conso:10, fuel:'gazole'};
function obRender(){
  document.querySelectorAll('.ob-step').forEach(el=> el.hidden = +el.dataset.step !== OB.step);
  document.querySelectorAll('.ob-steps span').forEach(el=> el.classList.toggle('on', +el.dataset.s <= OB.step));
  $('#obBack').hidden = OB.step===1; $('#obNext').textContent = OB.step===3 ? 'Voir mes conseils' : 'Suivant';
  document.querySelectorAll('#obCond button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.v===OB.conduite));
  document.querySelectorAll('#obVeh button').forEach(b=>b.setAttribute('aria-pressed', +b.dataset.v===OB.conso));
  document.querySelectorAll('#obFuel button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.v===OB.fuel));
  $('#obSurf').value = OB.surface;
}
function obOpen(){
  Object.assign(OB, {step:1, lieu:null, conduite:state.conduite, surface:state.surface, conso:state.conso, fuel:state.fuel});
  $('#obLieu').innerHTML = $('#lieu').innerHTML; $('#obLieu').value = state.lieu.mode==='node' ? state.lieu.id : 'cayenne';
  $('#obLieuInfo').textContent = ''; $('#onboard').hidden = false; $('#settings').open = false; obRender();
  $('#onboard').scrollIntoView({block:'start'}); $('#obLieu').focus({preventScroll:true});
}
function obClose(apply){
  if (apply){ state.lieu = OB.lieu || {mode:'node', id:$('#obLieu').value}; Object.assign(state, {conduite:OB.conduite, surface:OB.surface, conso:OB.conso, fuel:OB.fuel}); }
  state.onboarded = true; $('#onboard').hidden = true; update();
  if (apply) $('#now').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
}
$('#obLieu').addEventListener('change', ()=>{ OB.lieu = null; $('#obLieuInfo').textContent = ''; });
$('#obGps').addEventListener('click', ()=>{
  const fail = () => { $('#obLieuInfo').textContent = 'Localisation indisponible ici : choisissez votre commune dans la liste.'; };
  try { if (!navigator.geolocation) return fail(); $('#obLieuInfo').textContent = 'Recherche de votre position, un instant.';
    navigator.geolocation.getCurrentPosition(pos=>{ const la = pos.coords.latitude, lo = pos.coords.longitude;
      if (!inGuyane(la, lo)) { $('#obLieuInfo').textContent = 'Votre position est hors de Guyane : choisissez votre commune dans la liste.'; return; }
      OB.lieu = {mode:'gps', lat:la, lon:lo}; const r = locate(la, lo); $('#obLieuInfo').textContent = `Position trouvée, près de ${r.near.nom}.`; }, fail, {enableHighAccuracy:true, timeout:15000, maximumAge:600000}); } catch(e){ fail(); }
});
$('#obCond').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; OB.conduite = b.dataset.v; obRender(); });
$('#obVeh').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; OB.conso = +b.dataset.v; obRender(); });
$('#obFuel').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; OB.fuel = b.dataset.v; obRender(); });
$('#obSurf').addEventListener('input', e=>{ const v = parseFloat(e.target.value); if (v>0) OB.surface = v; });
$('#obNext').addEventListener('click', ()=>{ if (OB.step < 3){ OB.step++; obRender(); } else obClose(true); });
$('#obBack').addEventListener('click', ()=>{ if (OB.step > 1){ OB.step--; obRender(); } });
$('#obSkip').addEventListener('click', ()=> obClose(false));
$('#obAgain').addEventListener('click', obOpen);

initControls();
state.week = 0; update();
if (!state.onboarded) obOpen();
state.week = 0; renderDetail(); markHeatSel();
/* ---------- Archives : fichiers du site, puis base Supabase si elle est plus récente ---------- */
const getJSON = u => fetch(u, {cache:'no-cache'}).then(r=> r.ok ? r.json() : null).catch(()=>null);
const plusRecent = (neuf, actuel) => !actuel || !actuel.maj || (neuf && neuf.maj && neuf.maj >= actuel.maj);
function appliquerArchives({climat:cj, mercuriales:mj, carburant:fj, enso:ej}){
  let changed = false;
  if (ej && ej.saisons && ej.prevision && plusRecent(ej, ENSO)){ ENSO = ej; changed = true; }
  if (cj && cj.stations && ['cay','kou','slm','stg','mar'].every(id=>cj.stations[id] && cj.stations[id].annees) && plusRecent(cj, CLIMAT)){ CLIMAT = cj; for (const k in SER) delete SER[k]; changed = true; }
  if (fj && fj.mois && plusRecent(fj, CARBU) && Object.keys(fj.mois).length >= Object.keys(CARBU.mois).length){ CARBU = fj; changed = true; }
  if (mj && Array.isArray(mj.releves) && mj.releves.length && plusRecent(mj, OFFICIEL)){
    const rel = mj.releves.filter(r=>r && CROP[r.produit] && (!r.marche || r.marche==='guyane' || MKT[r.marche]) && +r.prix>0);
    if (rel.length){ OFFICIEL = {maj:mj.maj||null, releves:rel, familles:Array.isArray(mj.familles) ? mj.familles : (OFFICIEL.familles||[])}; changed = true; }
  }
  if (changed){ const keep = state.week; update(); state.week = keep; renderDetail(); markHeatSel(); }
}
Promise.all([getJSON('data/climat.json'), getJSON('data/mercuriales.json'), getJSON('data/carburant.json'), getJSON('data/enso.json')])
  .then(([cj, mj, fj, ej])=>appliquerArchives({climat:cj, mercuriales:mj, carburant:fj, enso:ej}));

/* ---------- Passerelle avec js/cloud.js (comptes et sauvegarde) ---------- */
window.CMG = {
  etat: () => JSON.parse(JSON.stringify(state)),
  appliquer: (partiel) => { const keep = state.week; Object.assign(state, partiel); if (!Array.isArray(state.parcelles)) state.parcelles = []; if (!Array.isArray(state.plantations)) state.plantations = []; if (partiel.onboarded) $('#onboard').hidden = true; update(); state.week = keep; renderDetail(); markHeatSel(); },
  archives: appliquerArchives
};
})();
