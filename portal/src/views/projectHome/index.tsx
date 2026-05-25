import { Layout, Menu, ConfigProvider, Button, Select, Input } from 'antd';
import { useState, useEffect } from 'react'
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { projectHomeType } from '@/constant/index'
import { fetchAssistantsData, fetchPluginData, fetchActionData, fetchModelsData, fetchRetrievalData, fetchApikeysData } from '../../Redux/actions';
import {
    QuestionCircleOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import './projectHome.scss';
import { setPlaygroundSelect } from '@/Redux/actions/playground'
import IconData from '../../assets/img/modelNew.svg?react'
import Assistant from '../../assets/img/assistantsNew.svg?react'
import Retrieval from '../../assets/img/retrievalNew.svg?react';
import Plugin from '../../assets/img/toolsNew.svg?react';
import Apikeys from '../../assets/img/apikeysNew.svg?react';
import RotexLogo from '../../assets/img/rotexaiLogo.svg?react';
import ArrowIcons from '../../assets/img/ArrowIcons.svg?react';
import RightArrow from '../../assets/img/rightarrow.svg?react';
import Playground from '../../assets/img/playgroundNew.svg?react';
import HomeIcon from '@/assets/img/homeIcon.svg?react'
import { useDispatch, useSelector } from 'react-redux';
const { Header, Content, Sider } = Layout;
const ProjectHome = () => {
    const { search, pathname } = useLocation();

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { playgroundType } = useSelector((state: any) => state.playgroundType)
    const { assistantPlaygroundId } = useSelector((state: any) => state.assistantId)
    const location = useLocation()
    const { modelName, modelId } = useSelector((state: any) => state.modelId)
    const keyReverseValue: Record<string, string> = {
        ['/project']: 'Home',
        ['/project/models']: 'Models',
        ['/project/home']: 'Home',
        ['/project/assistants']: 'Assistants',
        ['/project/collections']: 'Retrieval',
        ['/project/playground']: 'Playground',
        ['/project/tools']: 'Plugins',
        ['/project/tools/actions']: 'Actions',
        ['/project/tools/plugins']: 'Plugins',
        ['/project/apikeys']: 'API Keys',
    }
    const subMenuItems = [
        { key: '/project/tools/plugins', text: 'Plugins', path: `/project/tools/plugins` },
        { key: '/project/tools/actions', text: 'Actions', path: `/project/tools/actions` },
    ];
    const [key, setKey] = useState('')
    const filteredKeys = [location.pathname === `/project` || location.pathname === `/project/` ? `/project/home` : location.pathname, location.pathname.includes('tools') && `/project/tools`, !location.pathname.includes('tools/actions') && location.pathname.includes('tools') && `/project/tools/plugins`]

    const [selectedKey, setSelectedKey] = useState(filteredKeys.filter(item => Boolean(item)) as string[])
    const [isOpen, setOpen] = useState(selectedKey.filter(item => typeof item === 'string').some(item => (item as string).includes('tools')))
    const [collapsed, setCollapsed] = useState(false);
    const [assistantParams, setAssistantParams] = useState('')
    const internalDocsUrl = import.meta.env.VITE_INTERNAL_DOCS_URL

    useEffect(() => {
        const queryParams: any = new URLSearchParams(search);
        const assistantId = queryParams.get('assistant_id')

        if (location.pathname === `/project/playground` && assistantId && playgroundType === 'assistant') {
            setAssistantParams(`assistant_id=${assistantId}`)
        } else if (playgroundType === 'chat_completion' && modelId) {
            setAssistantParams(`model_id=${modelId}&model_name=${modelName}`)
        }
        const key = location.pathname
        setSelectedKey([key])
        setKey(key)
        if (key === `/project/tools`) {
            setSelectedKey([key, `/project/tools/plugins`])
            setOpen(true)
        } else {
            if (key === `/project/tools/plugins` || key === `/project/tools/actions`) {
                setOpen(true)
                setSelectedKey([key, `/project/tools`])
            } else {
                setOpen(false)
                setSelectedKey([key])
            }
        }
    }, [location.pathname, location.search])
    useEffect(() => {
        dispatch(fetchAssistantsData() as any);
        dispatch(fetchModelsData(20) as any);
        dispatch(fetchRetrievalData({
            limit: 20
        }) as any);
        dispatch(fetchApikeysData(20) as any)
        dispatch(fetchPluginData(20) as any)
        dispatch(fetchActionData(20) as any)
    }, []);
    const handleClickMenu = (e: projectHomeType) => {

        if (e.key !== '/' && e.key !== '/taskingCloud') {
            navigate(e.key)
        }
        if (e.key === `/project/playground`) {
            navigate(`${e.key}?${assistantParams}`)
        } else if (e.key !== '/' && e.key !== '/taskingCloud') {
            navigate(e.key)

        } else {
            navigate(null)
        }

    }
    const toggleCollapsed = () => {
        setCollapsed(!collapsed);
    };
    const handleSubMenuNew = ({ key }: { key: string }) => {
        setSelectedKey([`/project/tools`, key])
    }
    const handleChangePlaygroundModel = (value: string) => {
        // navigate(`/projects/${projectId}/playground`)
        if (value === 'chat_completion') {
            if (modelId && modelName) {
                navigate(`${pathname}?model_id=${modelId}&model_name=${modelName}`)
            } else {
                navigate(`${pathname}`)
            }

        } else if (value === 'assistant') {
            if (assistantPlaygroundId) {
                navigate(`${pathname}?assistant_id=${assistantPlaygroundId}`)
            } else {
                navigate(`${pathname}`)
            }
        }
        dispatch(setPlaygroundSelect(value))
    }
    const handleSubMenu = () => {
        setOpen(true)
    }
    const handleSubMenuClick = ({ key }: { key: string }) => {
        setKey(key)
    };
    const handleHome = () => navigate('/project/home')
    return (
        <Layout style={{ minHeight: '100vh', maxHeight: '100vh' }}>
            <Header className="header">
                <div className={`left-header1 ${collapsed ? 'collapsed-header' : ''}`}>
                    {!collapsed && <button className='brand-lockup' onClick={handleHome} aria-label='RotexAI Agent home'>
                        <RotexLogo />
                        <span>RotexAI Agent</span>
                    </button>}
                    {
                        !collapsed ? <div className='arrowiconsParent' onClick={toggleCollapsed}>
                            <ArrowIcons />
                        </div> : (
                            <div className='collapsed-brand' onClick={toggleCollapsed}>
                                <RotexLogo />
                                <RightArrow />
                            </div>
                        )
                    }

                </div>
                {isOpen && <div className='center-header' >
                    Tools
                </div>}
                <div className="right-header">
                    <div style={{ height: '100%', display: 'flex', alignItems: 'center' }}>
                        <span style={{ lineHeight: 1 }}>{keyReverseValue[key]}</span>
                        {keyReverseValue[key] === 'Playground' && <Select value={playgroundType} style={{ marginLeft: '10px', width: '155px' }} defaultValue='assistant' onChange={handleChangePlaygroundModel} options={[{ value: 'chat_completion', label: 'Chat Completion' }, { value: 'assistant', label: 'Assistant' }]}></Select>}
                    </div>

                    <div className='button-group-href'>
                        <Input className='global-search' prefix={<SearchOutlined />} placeholder='Search...' allowClear />
                        <Button
                            icon={<QuestionCircleOutlined />}
                            className='document-button cancel-button'
                            disabled={!internalDocsUrl}
                            onClick={() => internalDocsUrl && window.open(internalDocsUrl, '_blank')}
                        >
                            Internal Docs
                        </Button>
                    </div>

                </div>
            </Header>
            <Layout>
                <Sider width={collapsed ? 58 : 226} theme="light" >
                    <div className="menu-page">
                        <ConfigProvider theme={{
                            components: {
                                Menu: {
                                    itemSelectedBg: '#fef3c7',
                                    itemSelectedColor: '#b45309',
                                    itemActiveBg: '#fef3c7'
                                }
                            }
                        }}>
                            <Menu className={collapsed ? 'collapsed' : ''} inlineCollapsed={collapsed} mode="vertical" theme="light" selectedKeys={selectedKey} onClick={handleClickMenu} >
                                <Menu.Item key={`/project/home`} icon={<HomeIcon className="svg-icons" />}>
                                    <Link to={`/project/home`}>Home</Link>
                                </Menu.Item>
                                <Menu.Item key={'/project/playground'} icon={<Playground className="svg-icons" />}>
                                    <Link to={'/project/playground'}>Playground</Link>
                                </Menu.Item>

                                <Menu.Item key='/hr1' className='menu-hr' style={{ borderBottom: '1px solid #E4e4e4', borderRadius: 'none', height: '8px', width: '100%', margin: 0, marginBottom: '8px' }} >
                                </Menu.Item>
                                <Menu.Item key={'/project/models'} icon={<IconData className="svg-icons" />}>
                                    <Link to={'/project/models'}>Models</Link>
                                </Menu.Item>
                                <Menu.Item key={'/project/collections'} icon={<Retrieval className="svg-icons" />}>
                                    <Link to={'/project/collections'}>Retrieval</Link>
                                </Menu.Item>
                                <Menu.Item key={'/project/tools'} icon={<Plugin className="svg-icons" />} onClick={handleSubMenu}>
                                    <Link to={'/project/tools'}>Tools</Link>
                                </Menu.Item>
                                <Menu.Item key='/hr2' className='menu-hr' style={{ borderBottom: '1px solid #E4e4e4', borderRadius: 'none', height: '8px', width: '100%', margin: 0, marginBottom: '8px' }}>
                                </Menu.Item>
                                <Menu.Item key={`/project/assistants`} icon={<Assistant className="svg-icons" />}>
                                    <Link to={'/project/assistants'}>Assistants</Link>
                                </Menu.Item>
                                <Menu.Item key='/hr3' className='menu-hr' style={{ borderBottom: '1px solid #E4e4e4', borderRadius: 'none', height: '8px', width: '100%', margin: 0, marginBottom: '8px' }}>
                                </Menu.Item>
                                <Menu.Item key='/hr4' className='menu-hr border-hr' style={{ borderBottom: '1px solid #E4e4e4', borderRadius: 'none', height: '8px', margin: 0, marginBottom: '8px' }}>
                                </Menu.Item>
                                <Menu.Item key={'/project/apikeys'} className='api-key-menu' icon={<Apikeys className="svg-icons" />}>
                                    <Link to={'/project/apikeys'}>API Keys</Link>
                                </Menu.Item>

                                <Menu.Item className='version' disabled style={{ cursor: "default" }}>
                                    <span>RotexAI Agent v1.0.0</span>
                                </Menu.Item>
                            </Menu>
                        </ConfigProvider>
                    </div>
                </Sider>
                {isOpen && <Sider width={210} theme="light">
                    <div className="menu-page">
                        <ConfigProvider theme={{
                            components: {
                                Menu: {
                                    itemSelectedBg: '#fef3c7',
                                    itemSelectedColor: '#b45309',
                                    itemActiveBg: '#fef3c7'
                                }
                            }
                        }}>
                            <Menu mode="vertical" theme="light" onClick={handleSubMenuClick} selectedKeys={selectedKey} onSelect={handleSubMenuNew}>
                                {subMenuItems.map(item => (
                                    <Menu.Item key={item.key}>
                                        <Link to={item.path}>{item.text}</Link>
                                    </Menu.Item>
                                ))}
                            </Menu>
                        </ConfigProvider>
                    </div>
                </Sider>}
                <Layout>
                    <Content
                        className="site-layout-background"
                        style={{
                            margin: 0,
                            minHeight: 280,
                            display: 'flex',
                            flexDirection: 'column',
                            background: 'white'
                        }}
                    >
                        <Outlet></Outlet>
                    </Content>
                </Layout>
            </Layout>
        </Layout>

    );
};

export default ProjectHome;
