/* Shared Course Navigation Manifest for NJU 27000170 AI (Fall 2026) */
window.AI_COURSE = {
  title: "人工智能讲义",
  courseCode: "27000170",
  term: "Fall 2026 · 南京大学工程管理学院",
  instructor: "张思奇 (Siqi Zhang)",
  groups: [
    {
      name: "期中前 · 经典 AI 与机器学习（40%）",
      shortName: "期中前（40%）",
      items: [
        {
          id: "01",
          href: "lectures/01.html",
          shortTitle: "01 导论与建模工作流",
          title: "01 人工智能导论与工作流",
          summary: "AI 定义与三次浪潮、图灵测试、OR/优化与 AI 的联系、数据驱动工作流与课程体系。",
          meta: "Lec01 · 94 页",
          demos: 0
        },
        {
          id: "02",
          href: "lectures/02.html",
          shortTitle: "02 状态空间搜索算法",
          title: "02 状态空间搜索算法",
          summary: "状态空间六元组、BFS/DFS/UCS 复杂度与最优性、3/8-Puzzle 逆序数、Greedy 与 A* 可容许性/一致性。",
          meta: "Lec02 · 118 页",
          demos: 1
        },
        {
          id: "03",
          href: "lectures/03.html",
          shortTitle: "03 机器学习与线性回归",
          title: "03 机器学习基础与线性回归",
          summary: "监督/无监督/强化学习、最小二乘法、高斯噪声 MLE 等价推导、凸性、矩阵微积分与闭式解。",
          meta: "Lec03 · 86 页",
          demos: 1
        },
        {
          id: "04",
          href: "lectures/04.html",
          shortTitle: "04 凸优化、GD 与 SGD",
          title: "04 机器学习中的优化算法",
          summary: "L-光滑与 μ-强凸、GD 次线性 O(1/T) 与线性收敛、精确线搜索与 Armijo、SGD/Mini-Batch 与 Nesterov 加速。",
          meta: "Lec04 · 112 页",
          demos: 1
        },
        {
          id: "05",
          href: "lectures/05.html",
          shortTitle: "05 正则化与近端梯度",
          title: "05 回归评估、正则化与 PGD",
          summary: "MSE/MAE/R² 几何直觉、过拟合与多重共线性、Ridge/LASSO/Elastic Net、次梯度与 Proximal-GD 软阈值。",
          meta: "Lec05 · 42 页",
          demos: 1
        },
        {
          id: "06",
          href: "lectures/06.html",
          shortTitle: "06 分类、Softmax 与 ROC",
          title: "06 分类问题与性能评估",
          summary: "Logistic 回归交叉熵与凸性、Softmax 与 Log-Sum-Exp 技巧、混淆矩阵、Precision/Recall/F1 与 ROC-AUC。",
          meta: "Lec06 · 65 页",
          demos: 1
        },
        {
          id: "07",
          href: "lectures/07.html",
          shortTitle: "07 支持向量机与核方法",
          title: "07 支持向量机、对偶与核方法",
          summary: "最大间隔几何推导、拉格朗日对偶与 KKT 互补松弛、支持向量性质、RBF/多项式核技巧与 Hinge Loss。",
          meta: "Lec07 · 52 页",
          demos: 1
        },
        {
          id: "08",
          href: "lectures/08.html",
          shortTitle: "08 决策树、集成与 SLT",
          title: "08 决策树、集成学习与统计学习理论",
          summary: "ID3 信息增益、C4.5 增益率、CART Gini 指数、Bootstrap 63.2%、随机森林相关性降方差与偏差-方差分解。",
          meta: "Lec08 · 63 页",
          demos: 1
        },
        {
          id: "09",
          href: "lectures/09.html",
          shortTitle: "09 无监督学习：K-Means & PCA",
          title: "09 无监督学习：聚类与降维",
          summary: "K-Means 交替优化与 K-Means++、肘部法则与轮廓系数、PCA 最大方差特征值分解与方差贡献率。",
          meta: "Lec09 · 54 页",
          demos: 1
        }
      ]
    },
    {
      name: "期中后 · 深度、强化与大模型（60%）",
      shortName: "期中后（60%）",
      items: [
        {
          id: "10-11",
          href: "lectures/10-11.html",
          shortTitle: "10–11 深度学习、MLP 与 BP",
          title: "10–11 深度学习、多层感知机与反向传播",
          summary: "特征学习视角、神经元与激活函数、XOR 与万能逼近定理、计算图与反向传播、非凸鞍点与 Adam/Muon。",
          meta: "Lec10–11 · 106 页",
          demos: 1
        },
        {
          id: "12",
          href: "lectures/12.html",
          shortTitle: "12 训练技巧、CV 与 CNN",
          title: "12 神经网络训练、视觉与 CNN",
          summary: "Xavier/He 初始化、Weight Decay vs AdamW、Dropout 与 BatchNorm、双下降现象、2D 卷积核与特征图尺寸/参数计算。",
          meta: "Lec12 · 77 页",
          demos: 1
        },
        {
          id: "13-14",
          href: "lectures/13-14.html",
          shortTitle: "13–14 强化学习：MDP 与 PG",
          title: "13–14 强化学习入门：MDP、DP 与策略梯度",
          summary: "MDP 六元组、Bellman 一致性与最优算子 γ-压缩、值迭代 (VI) 与策略迭代 (PI)、LP 求解与 REINFORCE 策略梯度。",
          meta: "Lec13–14 · 100 页",
          demos: 1
        },
        {
          id: "15-18",
          href: "lectures/15-18.html",
          shortTitle: "15–18 Transformer 与 LLM",
          title: "15–18 Transformer、MicroGPT 与大模型基础",
          summary: "语言模型与 Seq2Seq、Scaled Dot-Product 与多头自注意力、RMSNorm/LayerNorm、MicroGPT 4192 参数拆解与 Scaling Law。",
          meta: "Lec15+18 · 199 页",
          demos: 1
        }
      ]
    },
    {
      name: "实战演练与期末冲刺",
      shortName: "作业与期末冲刺",
      items: [
        {
          id: "exam-prep",
          href: "lectures/exam-prep.html",
          shortTitle: "★ 作业精讲、真题全解与速查",
          title: "★ 期末冲刺：HW1/HW2 精讲、样卷全解与 A4 速查",
          summary: "FA26 期末练习题全套逐题精解（选择/判断/6 道大题）、HW1 & HW2 核心推导汇总与考前 A4 Cheatsheet 精华。",
          meta: "HW1 + HW2 + 期末样卷",
          demos: 0,
          isExam: true
        }
      ]
    }
  ]
};
