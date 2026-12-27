import sys; sys.argv=['x']
from view import *; import wear
P=[('fair','blond'),('gold','black'),('tan','black'),('deep','black'),('fair','red'),('peach','brown'),('brown','black'),('fair','chest')]; hs=['middle','crop','curlybob','braids','beach','sidebraid','afro','quiff','bob','twinbraids','messy']
L=[comp(hs[i%11],*P[i%8],hat=k) for i,k in enumerate(wear.T)]+[comp('buzz',*P[i%8],on=[(D,k)]) for D in (wear.Fc,wear.M,wear.J) for i,k in enumerate(D)]+[comp('crop',*P[i%8],beard=k) for i,k in enumerate(styles.B)]
sheet(L,'/tmp/b.png',16,4,(10,2,50,52)); print(len(L))
